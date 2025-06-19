#!/bin/bash

# 🔐 Secure Setup Script for Shein Order Assistant
# This script helps you set up your security code safely

echo "🔐 Setting up secure authentication for Shein Order Assistant"
echo "=================================================="

# Check if .env already exists
if [ -f "backend/.env" ]; then
    echo "⚠️  backend/.env already exists!"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 1
    fi
fi

# Copy the example file
echo "📋 Creating environment file from template..."
cp backend/.env.example backend/.env

# Prompt for security code
echo ""
echo "🔑 Security Code Setup"
echo "====================="
echo "Please enter your 4-character security code."
echo "This code will be used to access your application."
echo "⚠️  Make sure to remember this code!"
echo ""

while true; do
    read -p "Enter your 4-character security code: " -s security_code
    echo
    
    # Validate length
    if [ ${#security_code} -ne 4 ]; then
        echo "❌ Code must be exactly 4 characters. Please try again."
        continue
    fi
    
    # Confirm code
    read -p "Confirm your security code: " -s confirm_code
    echo
    
    if [ "$security_code" = "$confirm_code" ]; then
        break
    else
        echo "❌ Codes don't match. Please try again."
    fi
done

# Update the .env file with the security code
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s/SECURITY_CODE=XXXX/SECURITY_CODE=$security_code/" backend/.env
else
    # Linux
    sed -i "s/SECURITY_CODE=XXXX/SECURITY_CODE=$security_code/" backend/.env
fi

echo ""
echo "✅ Security code has been set successfully!"
echo ""
echo "📧 Email Configuration (Optional)"
echo "================================"
read -p "Do you want to configure email settings now? (y/N): " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Please enter your Gmail credentials:"
    read -p "Gmail address: " email_user
    read -p "Gmail app password: " -s email_pass
    echo
    
    # Update email settings
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/EMAIL_USER=your-email@gmail.com/EMAIL_USER=$email_user/" backend/.env
        sed -i '' "s/EMAIL_PASS=your-gmail-app-password/EMAIL_PASS=$email_pass/" backend/.env
        sed -i '' "s/EMAIL_FROM=your-email@gmail.com/EMAIL_FROM=$email_user/" backend/.env
    else
        # Linux
        sed -i "s/EMAIL_USER=your-email@gmail.com/EMAIL_USER=$email_user/" backend/.env
        sed -i "s/EMAIL_PASS=your-gmail-app-password/EMAIL_PASS=$email_pass/" backend/.env
        sed -i "s/EMAIL_FROM=your-email@gmail.com/EMAIL_FROM=$email_user/" backend/.env
    fi
    
    echo "✅ Email configuration completed!"
fi

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo "Your security code: $security_code"
echo "⚠️  IMPORTANT: Write down your security code and keep it safe!"
echo "⚠️  The .env file is ignored by git and won't be committed."
echo ""
echo "🚀 Next steps:"
echo "1. Start the backend: cd backend && npm run dev"
echo "2. Start the frontend: cd frontend && npm run dev"
echo "3. Visit http://localhost:3000 and enter your security code"
echo ""
echo "🔒 Security Notes:"
echo "- Your code is stored only in backend/.env (not in source code)"
echo "- The .env file is ignored by git for security"
echo "- Code validation happens server-side"
echo ""

# Clear sensitive variables
unset security_code
unset confirm_code
unset email_pass
