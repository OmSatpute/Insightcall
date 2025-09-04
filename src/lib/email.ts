import nodemailer from 'nodemailer';
import { prisma } from './prisma';

// Create transporter
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export class EmailService {
  // Send organization invitation
  static async sendInvitation(
    email: string,
    organizationName: string,
    inviterName: string,
    inviteToken: string
  ): Promise<boolean> {
    try {
      const inviteUrl = `${process.env.NEXTAUTH_URL}/api/organization/accept-invite?token=${inviteToken}`;
      
      const template: EmailTemplate = {
        subject: `You've been invited to join ${organizationName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>You've been invited!</h2>
            <p>Hello,</p>
            <p><strong>${inviterName}</strong> has invited you to join <strong>${organizationName}</strong> on InsightCall.</p>
            <p>InsightCall is an AI-powered platform for live call insights and collaboration.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${inviteUrl}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Accept Invitation
              </a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p>${inviteUrl}</p>
            <p>This invitation will expire in 7 days.</p>
            <p>Best regards,<br>The InsightCall Team</p>
          </div>
        `,
        text: `
          You've been invited!
          
          Hello,
          
          ${inviterName} has invited you to join ${organizationName} on InsightCall.
          
          Accept your invitation here: ${inviteUrl}
          
          This invitation will expire in 7 days.
          
          Best regards,
          The InsightCall Team
        `
      };

      await this.sendEmail(email, template);
      return true;
    } catch (error) {
      console.error('Failed to send invitation email:', error);
      return false;
    }
  }

  // Send call reminder
  static async sendCallReminder(
    email: string,
    userName: string,
    callTitle: string,
    callTime: Date,
    callUrl: string
  ): Promise<boolean> {
    try {
      const template: EmailTemplate = {
        subject: `Reminder: ${callTitle} starts in 15 minutes`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Call Reminder</h2>
            <p>Hello ${userName},</p>
            <p>This is a reminder that your call <strong>${callTitle}</strong> starts in 15 minutes.</p>
            <p><strong>Time:</strong> ${callTime.toLocaleString()}</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${callUrl}" 
                 style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Join Call
              </a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p>${callUrl}</p>
            <p>Best regards,<br>The InsightCall Team</p>
          </div>
        `,
        text: `
          Call Reminder
          
          Hello ${userName},
          
          This is a reminder that your call "${callTitle}" starts in 15 minutes.
          
          Time: ${callTime.toLocaleString()}
          
          Join your call here: ${callUrl}
          
          Best regards,
          The InsightCall Team
        `
      };

      await this.sendEmail(email, template);
      return true;
    } catch (error) {
      console.error('Failed to send call reminder:', error);
      return false;
    }
  }

  // Send call summary
  static async sendCallSummary(
    email: string,
    userName: string,
    callTitle: string,
    summary: string,
    insights: any[],
    callUrl: string
  ): Promise<boolean> {
    try {
      const insightsHtml = insights.map(insight => 
        `<li><strong>${insight.type}:</strong> ${insight.content}</li>`
      ).join('');

      const template: EmailTemplate = {
        subject: `Call Summary: ${callTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Call Summary</h2>
            <p>Hello ${userName},</p>
            <p>Here's a summary of your recent call: <strong>${callTitle}</strong></p>
            
            <h3>Summary</h3>
            <p>${summary}</p>
            
            <h3>Key Insights</h3>
            <ul>
              ${insightsHtml}
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${callUrl}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                View Full Details
              </a>
            </div>
            
            <p>Best regards,<br>The InsightCall Team</p>
          </div>
        `,
        text: `
          Call Summary
          
          Hello ${userName},
          
          Here's a summary of your recent call: ${callTitle}
          
          Summary:
          ${summary}
          
          Key Insights:
          ${insights.map(insight => `- ${insight.type}: ${insight.content}`).join('\n')}
          
          View full details: ${callUrl}
          
          Best regards,
          The InsightCall Team
        `
      };

      await this.sendEmail(email, template);
      return true;
    } catch (error) {
      console.error('Failed to send call summary:', error);
      return false;
    }
  }

  // Send password reset email
  static async sendPasswordReset(
    email: string,
    resetToken: string
  ): Promise<boolean> {
    try {
      const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`;
      
      const template: EmailTemplate = {
        subject: 'Reset your InsightCall password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Password Reset Request</h2>
            <p>Hello,</p>
            <p>We received a request to reset your password for your InsightCall account.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p>${resetUrl}</p>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this password reset, you can safely ignore this email.</p>
            <p>Best regards,<br>The InsightCall Team</p>
          </div>
        `,
        text: `
          Password Reset Request
          
          Hello,
          
          We received a request to reset your password for your InsightCall account.
          
          Reset your password here: ${resetUrl}
          
          This link will expire in 1 hour.
          
          If you didn't request this password reset, you can safely ignore this email.
          
          Best regards,
          The InsightCall Team
        `
      };

      await this.sendEmail(email, template);
      return true;
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return false;
    }
  }

  // Send welcome email
  static async sendWelcome(
    email: string,
    userName: string
  ): Promise<boolean> {
    try {
      const template: EmailTemplate = {
        subject: 'Welcome to InsightCall!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Welcome to InsightCall!</h2>
            <p>Hello ${userName},</p>
            <p>Welcome to InsightCall - your AI-powered platform for live call insights and collaboration!</p>
            
            <h3>What you can do with InsightCall:</h3>
            <ul>
              <li>Schedule and join video calls</li>
              <li>Take collaborative notes in real-time</li>
              <li>Get AI-powered insights during calls</li>
              <li>Analyze call sentiment and engagement</li>
              <li>Manage your team and organization</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Get Started
              </a>
            </div>
            
            <p>If you have any questions, feel free to reach out to our support team.</p>
            <p>Best regards,<br>The InsightCall Team</p>
          </div>
        `,
        text: `
          Welcome to InsightCall!
          
          Hello ${userName},
          
          Welcome to InsightCall - your AI-powered platform for live call insights and collaboration!
          
          What you can do with InsightCall:
          - Schedule and join video calls
          - Take collaborative notes in real-time
          - Get AI-powered insights during calls
          - Analyze call sentiment and engagement
          - Manage your team and organization
          
          Get started: ${process.env.NEXTAUTH_URL}/dashboard
          
          If you have any questions, feel free to reach out to our support team.
          
          Best regards,
          The InsightCall Team
        `
      };

      await this.sendEmail(email, template);
      return true;
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return false;
    }
  }

  // Generic email sending method
  private static async sendEmail(to: string, template: EmailTemplate): Promise<void> {
    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    };

    await transporter.sendMail(mailOptions);
  }
} 