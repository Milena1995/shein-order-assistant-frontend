// Server-side session management for enhanced security
import crypto from 'crypto';

class SessionManager {
  constructor() {
    this.sessions = new Map(); // In production, use Redis or database
    this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
    
    // Clean up expired sessions every hour
    setInterval(() => this.cleanupExpiredSessions(), 60 * 60 * 1000);
  }

  /**
   * Generate a secure session token
   * @returns {string} Session token
   */
  generateSessionToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Create a new session
   * @param {string} userId - User identifier
   * @returns {string} Session token
   */
  createSession(userId = 'default-user') {
    const sessionToken = this.generateSessionToken();
    const session = {
      userId,
      createdAt: Date.now(),
      lastAccessed: Date.now(),
      isValid: true
    };

    this.sessions.set(sessionToken, session);
    console.log(`✅ Session created: ${sessionToken.substring(0, 8)}...`);
    
    return sessionToken;
  }

  /**
   * Validate a session token
   * @param {string} sessionToken - Session token to validate
   * @returns {boolean} True if session is valid
   */
  validateSession(sessionToken) {
    if (!sessionToken) return false;

    const session = this.sessions.get(sessionToken);
    if (!session) return false;

    // Check if session has expired
    const now = Date.now();
    if (now - session.createdAt > this.sessionTimeout) {
      this.sessions.delete(sessionToken);
      console.log(`⏰ Session expired: ${sessionToken.substring(0, 8)}...`);
      return false;
    }

    // Update last accessed time
    session.lastAccessed = now;
    console.log(`✅ Session validated: ${sessionToken.substring(0, 8)}...`);
    
    return session.isValid;
  }

  /**
   * Invalidate a session (logout)
   * @param {string} sessionToken - Session token to invalidate
   */
  invalidateSession(sessionToken) {
    if (this.sessions.has(sessionToken)) {
      this.sessions.delete(sessionToken);
      console.log(`🚪 Session invalidated: ${sessionToken.substring(0, 8)}...`);
    }
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions() {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [token, session] of this.sessions.entries()) {
      if (now - session.createdAt > this.sessionTimeout) {
        this.sessions.delete(token);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`🧹 Cleaned up ${cleanedCount} expired sessions`);
    }
  }

  /**
   * Get session statistics
   * @returns {object} Session statistics
   */
  getStats() {
    return {
      activeSessions: this.sessions.size,
      sessionTimeout: this.sessionTimeout,
      uptime: process.uptime()
    };
  }
}

// Export singleton instance
export const sessionManager = new SessionManager();
