import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export class EmailService {
  constructor() {
    this.transporter = null;
    this.init();
  }

  init() {
    this.transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email service connected successfully');
      return true;
    } catch (error) {
      console.error('❌ Email service connection failed:', error.message);
      return false;
    }
  }

  generateEmailTemplate(clientData) {
    const { name, products, totalEur, totalFcfa, exchangeRate } = clientData;
    
    const productList = products.map(product => 
      `• ${product.name} (Qty: ${product.quantity}) - ${product.price}`
    ).join('\n');

    return {
      subject: `Votre commande Shein - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #ff6b6b; padding-bottom: 10px;">
            Bonjour ${name} ! 👋
          </h2>
          
          <p style="color: #555; line-height: 1.6;">
            Voici le récapitulatif de votre commande Shein :
          </p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">📦 Produits commandés :</h3>
            <div style="white-space: pre-line; color: #555; line-height: 1.8;">
${productList}
            </div>
          </div>
          
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #2d5a2d; margin-top: 0;">💰 Récapitulatif des prix :</h3>
            <p style="margin: 5px 0; color: #2d5a2d;">
              <strong>Total en EUR :</strong> €${totalEur.toFixed(2)}
            </p>
            <p style="margin: 5px 0; color: #2d5a2d;">
              <strong>Taux de change :</strong> ${exchangeRate} FCFA/EUR
            </p>
            <p style="margin: 5px 0; color: #2d5a2d; font-size: 18px;">
              <strong>Total en FCFA :</strong> ${totalFcfa.toLocaleString()} FCFA
            </p>
          </div>
          
          <p style="color: #555; line-height: 1.6;">
            Merci pour votre confiance ! Si vous avez des questions, n'hésitez pas à me contacter.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #888; font-size: 12px;">
            <p>Cet email a été généré automatiquement par l'Assistant Commandes Shein.</p>
          </div>
        </div>
      `,
      text: `
Bonjour ${name} !

Voici le récapitulatif de votre commande Shein :

Produits commandés :
${productList}

Récapitulatif des prix :
- Total en EUR : €${totalEur.toFixed(2)}
- Taux de change : ${exchangeRate} FCFA/EUR
- Total en FCFA : ${totalFcfa.toLocaleString()} FCFA

Merci pour votre confiance !
      `
    };
  }

  async sendEmail(to, clientData) {
    try {
      const template = this.generateEmailTemplate(clientData);
      
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: to,
        subject: template.subject,
        text: template.text,
        html: template.html
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email sent to ${to}:`, result.messageId);
      
      return {
        success: true,
        messageId: result.messageId,
        to: to
      };
    } catch (error) {
      console.error(`❌ Failed to send email to ${to}:`, error.message);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  async sendBulkEmails(clients) {
    const results = [];
    
    for (const client of clients) {
      try {
        const result = await this.sendEmail(client.email, client);
        results.push({
          client: client.name,
          email: client.email,
          success: true,
          messageId: result.messageId
        });
        
        // Add delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        results.push({
          client: client.name,
          email: client.email,
          success: false,
          error: error.message
        });
      }
    }
    
    return results;
  }
}
