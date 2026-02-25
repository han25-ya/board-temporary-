const Post = require('../models/post');
const ServerInformation = require('../models/serverInformation');

exports.getPosts = (req, res, next) => {
    const totalPosts = ServerInformation.getTotalPosts();
    const page = +req.query.page || 1;
    if(page != 1 && (page < 1 || page > Math.ceil(totalPosts / 10)+1)) {
        return res.status(404).render('post/index', {
            posts: [],
            pageTitle: 'All Posts',
            path: '/err/',
            loginUser: req.signedCookies.userName,
            totalPosts: totalPosts,
            currentPage: page,
            hasNextPage: (page > 3) ? page + 3 <= Math.ceil(totalPosts / 10) : Math.ceil(totalPosts / 10) > 5,
            hasPreviousPage: page > 3,
            nextPage: (page > 3) ? page + 3 : 6,
            previousPage: page - 3,
            lastPage: Math.ceil(totalPosts / 10)
        });
    }else{
        Post.SlicePosts(page, slicedPosts => {
            res.render('post/index', {
                posts: slicedPosts,
                pageTitle: 'All Posts',
                path: '/main/',
                loginUser: req.signedCookies.userName,
                totalPosts: totalPosts,
                currentPage: page,
                hasNextPage: (page > 3) ? page + 3 <= Math.ceil(totalPosts / 10) : Math.ceil(totalPosts / 10) > 5,
                hasPreviousPage: page > 3,
                nextPage: (page > 3) ? page + 3 : 6,
                previousPage: (Math.ceil(totalPosts / 10) - page > 2) ? page - 3 : Math.ceil(totalPosts / 10)-5,
                lastPage: Math.ceil(totalPosts / 10)
            });
        });
    }
};

// exports.getProduct = (req, res, next) => {
//   const postId = req.params.productId;
//   Post.findById(postId, product => {
//     res.render('post/detail', {
//       product: product,
//       pageTitle: product.title,
//       path: '/posts/',
//       loginUser: req.signedCookies.userName
//     });
//   });
// };

exports.getAddPost = (req, res, next) => {
  if(!req.signedCookies.userName){
    return res.send('<script>alert("로그인이 필요합니다.");location.href="/user/login"</script>');
  }
  res.render('post/edit-post', {
    pageTitle: 'Add Post',
    path: '/add-post/',
    editing: false,
    loginUser: req.signedCookies.userName
  });
};

exports.postAddPost = (req, res, next) => {
    var today = new Date();
    const writer = req.signedCookies.userName;
    const title = req.body.title;
    const content = req.body.content;
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + today.getDate()).slice(-2);
    const time = ('0' + today.getHours()).slice(-2) + ':' + ('0' + today.getMinutes()).slice(-2);
    const post = new Post(null, writer, title, content, [], year, month, day, time, 0);
    post.save();
    res.redirect('/main/');
};

exports.postAddComment = (req, res, next) => {
  const postId = +req.body.postId;
  const writer = req.signedCookies.userName;
  const content = req.body.commentWritten;
  const commentid = JSON.parse(req.body.comment).length;
  console.log(postId, writer, content, commentid);
  Post.AddComment(postId, writer, content, commentid);
  return res.redirect('/posts/detail/' + postId);
}

exports.postDeleteComment = (req, res, next) => {
  const commentId = req.body.commentId;
  const postId = req.body.postId;
  Post.deleteComment(postId, commentId);
  return res.redirect('/posts/detail/' + postId);
}

exports.getPost = (req, res, next) => {
  const postId = req.params.postId;
  Post.findById(postId, post => {
    Post.increaseViews(postId);
    res.render('post/detail', {
      post: post,
      pageTitle: 'Post Detail',
      path: '/posts/',
      loginUser: req.signedCookies.userName
    });
  });
};

exports.getEditPost= (req, res, next) => {
  const editMode = req.query.edit;
  if (!editMode) {
    return res.redirect('/main/');
  }
  if (!req.signedCookies.userName) {
    return res.redirect('/user/login/');
  }else{
    const postId = req.params.postId;
    Post.findById(postId, post => {
      if (!post) {
        return res.redirect('/main/');
      }
      if(post.writer !== req.signedCookies.userName){
        return res.send('<script>alert("본인 글만 수정할 수 있습니다.");location.href="/main/"</script>');
      }
    res.render('post/edit-post', {
      pageTitle: 'Edit Post',
      path: '/posts/edit-post/',
      editing: editMode,
      post: post,
      loginUser: req.signedCookies.userName
    });
  });
  }
};

exports.postEditPost = (req, res, next) => {
  const postId = +req.body.postId;
  const writer = req.body.userName;
  const title = req.body.title;
  const content = req.body.content;
  const comment = JSON.parse(req.body.comment);
  const year = req.body.year;
  const month = req.body.month;
  const day = req.body.day;
  const time = req.body.time;
  const views = +req.body.views;
  const updatedPost = new Post(
    postId, 
    writer, 
    title, 
    content, 
    comment, 
    year, 
    month, 
    day, 
    time,
    views
  );
  updatedPost.save();
  return res.redirect('/posts/detail/' + postId);
};

exports.postDeletePost = (req, res, next) => {
  const postId = req.body.postId;
  Post.deleteById(postId);
  res.redirect('/main/');
};

exports.getUserPosts = (req, res, next) => {
    if(!req.signedCookies.userName){
        return res.send('<script>alert("로그인이 필요합니다.");location.href="/user/login/"</script>');
    }
    Post.getUserPosts(req.signedCookies.userName, totalPosts => {
        const page = +req.query.page || 1;
        if(page != 1 && (page < 1 || page > Math.ceil(totalPosts.length / 10)+1)) {
            return res.status(404).render('post/index', {
                posts: [],
                pageTitle: 'User Posts',
                path: '/err/',
                loginUser: req.signedCookies.userName,
                totalPosts: 0,
                currentPage: page,
                hasNextPage: page + 3 <= Math.ceil(totalPosts.length / 10),
                hasPreviousPage: page > 3,
                nextPage: page + 3,
                previousPage: page - 3,
                lastPage: Math.ceil(totalPosts.length / 10)
        });
    }else{
        Post.SliceUserPosts(page, req.signedCookies.userName, slicedPosts => {
            res.render('post/index', {
                posts: slicedPosts,
                pageTitle: 'User Posts',
                path: '/userposts/',
                loginUser: req.signedCookies.userName,
                totalPosts: totalPosts,
                currentPage: page,
                hasNextPage: (page > 3) ? page + 3 <= Math.ceil(totalPosts.length / 10) : Math.ceil(totalPosts.length / 10) > 5,
                hasPreviousPage: page > 3,
                nextPage: (page > 3) ? page + 3 : 6,
                previousPage: page - 3,
                lastPage: Math.ceil(totalPosts.length / 10)
            });
        });
    }
});}