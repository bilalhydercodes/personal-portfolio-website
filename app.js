
const path=require("path")
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);

const errorsController=require("./controllers/errorsController");
const mainRouter=require("./routes/mainRouter");
const authRouter = require('./routes/authRouter');
const User = require('./models/userModel'); // Import User model

const app = express();

const PORT = 3000;
const DB_PATH = "mongodb+srv://bilalhyder:bilal@personal.3f7raqs.mongodb.net/personalDB";

const store = new MongoDBStore({
  uri: DB_PATH,
  collection: "sessions",
});

store.on("error", function (error) {
  console.log("❌ Session Store Error:", error);
});

// ✅ VIEW ENGINE
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ✅ MIDDLEWARES
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "KnowledgeGate AI with Complete Coding",
    resave: false,
    saveUninitialized: false,
    store: store,
    cookie: {
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

app.use((req, res, next) => {
  if (!req.session.user) {
    return next();
  }
  User.findById(req.session.user._id)
    .then(user => {
      req.user = user;
      next();
    })
    .catch(err => console.log(err));
});

// ✅ session to all ejs
app.use((req, res, next) => {
  res.locals.isLoggedIn = req.session.isLoggedIn;
  res.locals.user = req.user;
  next();
});



app.use(authRouter);
app.use(mainRouter)
app.use(errorsController.get404);


// ✅ DB + server
mongoose
  .connect(DB_PATH)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => console.log("❌ MongoDB error:", err));
