const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendWelcomeEmail(email) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Bienvenido a Casa de Cambio Digital',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">¡Bienvenido a Casa de Cambio Digital!</h2>
          <p>Hola,</p>
          <p>Te damos la bienvenida a nuestra plataforma de cambio de divisas.</p>
          <p>Ahora puedes:</p>
          <ul>
            <li>Realizar solicitudes de compra y venta de dólares</li>
            <li>Consultar las tasas de cambio actuales</li>
            <li>Gestionar tus solicitudes de cambio</li>
          </ul>
          <p>Si tienes alguna pregunta, no dudes en contactarnos.</p>
          <p>Saludos,<br>El equipo de Casa de Cambio Digital</p>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  }

  async sendNotificationEmail(email, subject, message) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">${subject}</h2>
          <p>${message}</p>
          <p>Saludos,<br>El equipo de Casa de Cambio Digital</p>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Notification email sent to ${email}`);
    } catch (error) {
      console.error('Error sending notification email:', error);
      throw error;
    }
  }
}

module.exports = EmailService;


