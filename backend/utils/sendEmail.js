import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendResetEmail = async (to, resetLink) => {
  await resend.emails.send({
    from: process.env.MAIL_FROM,
    to,
    subject: "Đặt lại mật khẩu",
    html: `
      <h3>Đặt lại mật khẩu</h3>
      <p>Link có hiệu lực trong 15 phút:</p>
      <a href="${resetLink}">${resetLink}</a>
    `,
  });
};