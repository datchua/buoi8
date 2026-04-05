const crypto = require("crypto");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/NNPTUD-C5")
  .then(() => console.log("DB connected"))
  .catch(err => console.log(err));

const userController = require("./controllers/users");

// 👉 dán ID role user
const ROLE_USER_ID = "69c4f3e61f3c9f29a9fe3c79";

// random password
function generatePassword() {
  return crypto.randomBytes(8).toString("hex");
}

// delay tránh mailtrap lỗi
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// mailtrap
const transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "38b8feeb6cc716",
    pass: "4686bb3e919901"
  }
});

// gửi mail
async function sendMail(email, password)
 {
  await transporter.sendMail({
    from: '"Admin" <admin@test.com>',
    to: email,
    subject: "Tài khoản của bạn",
    text: `Password của bạn là: ${password}`
  });
}

// 🚀 LOOP TẠO USER
async function run() {
  for (let i = 100; i <= 150; i++) {

    let username = "user" + String(i).padStart(2, "0"); 
    let email = username + "@test.com";

    let password = generatePassword();

    try {
      await userController.CreateAnUser(
        username,
        password,
        email,
        new mongoose.Types.ObjectId(ROLE_USER_ID),
        null,
        username,
        "",
        true,
        0
      );

      await sendMail(email, password);
      await sleep(5000);

      console.log("Đã tạo:", username);

      await sleep(2000); // tránh mailtrap block

    } catch (err) {
      console.log("Lỗi:", username, err.message);
    }
  }

  console.log("DONE!");
  process.exit();
}

run();