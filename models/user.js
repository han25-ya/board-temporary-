const fs = require('fs');
const path = require('path');

const i = path.join(
  path.dirname(process.mainModule.filename),
  'data',
  'user.json'
);

const getUserFromFile = cb => {
  fs.readFile(i, (err, fileContent) => {
    if (err) {
      cb([]);
    } else {
      cb(JSON.parse(fileContent));
    }
  });
};

module.exports = class User {
  constructor(id, userName, password) {
    this.id = id;
    this.userName = userName;
    this.password = password;
  }

    static findById(id, cb) {
      getUserFromFile(users => {
        const user = users.find(u => u.id === id);
        cb(user);
      });
    }

    static findByUserName(userName, cb) {
      getUserFromFile(users => {
        const user = users.find(u => u.userName === userName);
        cb(user);
      });
    }

    save(){
      getUserFromFile(users => {
        users.push(this);
        fs.writeFile(i, JSON.stringify(users), err => {
          console.log(err);
        });
    });
  };

};