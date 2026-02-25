const User = require('../models/user');

exports.getLogin = (req, res, next) => {
  res.render('user/login', {
    pageTitle: 'User Login',
    path: '/user/login/',
    loginUser: req.signedCookies.userName
  });
};

exports.postLogin = (req, res, next) => {
  const { id, password } = req.body;
  
  User.findById(id, user => {
    console.log(user, password === user.password);
    if (user && password === user.password) {
      // req.session.userName = user.userName;
      // req.session.save();
      //크롬 설정때문에 추가 설정 해야함
      res.cookie('userName', 
        user.userName, 
        { maxAge: 1000 * 60 * 60 * 24, 
          httpOnly: true, 
          sameSite: 'none', 
          secure: true,
          signed: true
        });
      req.loginUser = user;
      return res.redirect('/main/');
    }else{
      res.send('<script>alert("아이디 또는 비밀번호가 잘못되었습니다.");location.href="/user/login/"</script>')
    }
  });
};

exports.logout = (req, res, next) => {
  req.loginUser = null;
  // req.session.destroy();
  if(req.signedCookies.userName){
    res.clearCookie('userName');
  }
  res.redirect('/user/login/');
};

exports.getSignin = (req, res, next) => {
  res.render('user/signin', {
    pageTitle: 'User Signin',
    path: '/user/signin/',
    loginUser: req.signedCookies.userName
  });
};

exports.postSignin = (req, res, next) => {
  const { id, userName, password } = req.body;
  User.findByUserName(userName, user => {
    if (user) {
      return  res.send('<script>alert("이미 존재하는 아이디 혹은 이름입니다.");location.href="/user/signin/"</script>');
    }else{
      User.findById(id, userById => {
        if (userById) {
          return res.send('<script>alert("이미 존재하는 아이디 혹은 이름입니다.");location.href="/user/signin/"</script>');
        }else{
          const newUser = new User(id, userName, password);
          newUser.save();
          res.redirect('/user/login/');
        }
      });
      
    }
  });
};