const fs = require('fs');
const path = require('path');

const ServerInformation = require('./serverInformation');
const { get } = require('http');

const p = path.join(
  path.dirname(process.mainModule.filename),
  'data',
  'post.json'
);

const i = path.join(
  path.dirname(process.mainModule.filename),
  'data',
  'serverInformation.json'
);

const getServerInformationFromFile = cb => {
  fs.readFile(i, (err, fileContent) => {
    if (err) {
      cb({ howmany: 0 });
    } else {
      cb(JSON.parse(fileContent));
    }
  });
};

const getPostsFromFile = cb => {
  fs.readFile(p, (err, fileContent) => {
    if (err) {
      cb([]);
    } else {
      cb(JSON.parse(fileContent));
    }
  });
};

module.exports = class Post {
  constructor(id, writer, title, content, comments, year, month, day, time, views) {
    this.id = id;
    this.writer = writer;
    this.title = title;
    this.content = content;
    this.comments = comments;
    this.year = year;
    this.month = month;
    this.day = day;
    this.time = time;
    this.views = views;
  }

  static getUserPosts(writer, cb) {
      getPostsFromFile(posts => {
        const userPosts = posts.filter(post => post.writer === writer);
        cb(userPosts);
      });
    }

  static SlicePosts(page, cb) {
    const totalPosts = ServerInformation.getTotalPosts();
    if(page === 1 && totalPosts <=10){
      getPostsFromFile(posts => {
        cb(posts);
      });
    }else{
      let start = (page - 1) * 10;
      page = +page;
      let end = 0;
      if(totalPosts < page * 10){
        end = totalPosts;
      }else{
        end = start + 10;
      }
      getPostsFromFile(posts => {
        const slicedPosts = posts.slice(start, end);
        cb(slicedPosts);
      });
      return;
    }

    // return new Promise((resolve, reject) => {
    //   getPostsFromFile(posts => {
    //     const start = (page - 1) * 10;
    //     const end = start + 10;
    //     const slicedPosts = posts.slice(start, end);
    //     resolve(slicedPosts);
    //   });
    // });
  } 

  save() {
    getPostsFromFile(posts => {
      if (this.id) {
        const existingPostIndex = posts.findIndex(
          post => post.id === +this.id
        );
        posts[existingPostIndex] = this;
        fs.writeFile(p, JSON.stringify(posts), err => {
          console.log(err);
        });
        // const existingPostIndex = posts.findIndex(
        //   post => post.id === +this.id
        // );
        // console.log("existingPostIndex: " + existingPostIndex);
        // const updatedPosts = [...posts];
        // console.log("existingPostIndex: " + this);
        // updatedPosts[existingPostIndex] = this;
        // fs.writeFile(p, JSON.stringify(updatedPosts), err => {
        //   console.log(err);
        // });
      } else {
        var post = this;
          getServerInformationFromFile(info => {
            post.id = info.howmany + 1;
            let updated = { howmany: post.id };
            posts.unshift(post);
            fs.writeFile(p, JSON.stringify(posts), err => {
              console.log(err);
            });
            fs.writeFile(i, JSON.stringify(updated), err => {
              console.log(err);
            });
          });
          // posts.unshift(post);
          // fs.writeFile(p, JSON.stringify(posts), err => {
          //   console.log(err);
          // });
      }
    });
  }

  static fetchAll(cb) {
    getPostsFromFile(cb);
  }

  static findById(id, cb) {
    getPostsFromFile(posts => {
      const post = posts.find(p => p.id === +id);
      cb(post);
    });
  }

  static increaseViews(id, cb) {
    getPostsFromFile(posts => {
      const viewedPostIndex = posts.findIndex(
          post => post.id === +id
        );
        const updatedPosts = [...posts];
        updatedPosts[viewedPostIndex].views += 1;
        fs.writeFile(p, JSON.stringify(updatedPosts), err => {
          console.log(err);
        });
      });  
    }

  static deleteById(id) {
    getPostsFromFile(posts => {
      const updatedPosts = posts.filter(post => post.id !== +id);
      fs.writeFile(p, JSON.stringify(updatedPosts), err => {
        console.log(err);
      });
    });
  }

  static deleteComment(pid, cid) {
    getPostsFromFile(posts => {
      const editedPostIndex = posts.findIndex(
        post => post.id === +pid
      ); 
      const updatedPostComment = posts[editedPostIndex].comments.filter(comment => comment.id != +cid);
      posts[editedPostIndex].comments = updatedPostComment;
      fs.writeFile(p, JSON.stringify(posts), err => {
        console.log(err);
      });
    });
  }

  static SliceUserPosts(page, writer, cb) {
    getPostsFromFile(posts => {
        const totalPosts = posts.filter(post => post.writer === writer);
    if(page === 1 && totalPosts.length <=10){
      cb(totalPosts);
    }else{
      let start = (page - 1) * 10;
      page = +page;
      let end = 0;
      if(totalPosts.length < page * 10){
        end = totalPosts.length;
      }else{
        end = start + 10;
      }
      const slicesdPosts = totalPosts.slice(start, end);
      cb(slicesdPosts);
      return;
    }
    });
    
  } 

  static getUserPosts(writer, cb) {
    getPostsFromFile(posts => {
      const userPosts = posts.filter(post => post.writer === writer);
      if(!userPosts){
        cb([]);
      }else{
        cb(userPosts);
      }
    });
  }

  static AddComment(id, writer, comment, cid) {
    getPostsFromFile(posts => {
      const editedPostIndex = posts.findIndex(
        post => post.id === +id
      ); 
        const updatedPosts = [...posts];
        const commentId = cid + 1;
        updatedPosts[editedPostIndex].comments.push({"id": commentId,"writer": writer, "content": comment});
        fs.writeFile(p, JSON.stringify(updatedPosts), err => {
          console.log(err);
        });    
    })
  }
};