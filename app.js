const path = require('path');

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const cors = require('cors');
const cookieParser = require('cookie-parser');

const errorController = require('./controllers/error');

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const userRoutes = require('./routes/user');
const postRoutes = require('./routes/post');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser('secret key'));
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
// app.use(session({ 
//   secret: 'secret key',   
//   resave: false,                 
//   saveUninitialized: true,
//   cookie: {
//     maxAge: 1000 * 60 * 60 * 24,
//     httpOnly: true,
//     sameSite: 'none',
//     secure: true
//   },
//   rolling: true,
//   store: new FileStore()    
// }));

app.use('/user', userRoutes);
app.use(postRoutes);

app.use(errorController.get404);

app.listen(3000);
