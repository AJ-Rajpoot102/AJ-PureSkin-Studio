// Keep contact mail isolated from NextAuth's older optional Nodemailer peers.
declare module "contact-mailer" {
  import nodemailer from "nodemailer";
  export = nodemailer;
}
