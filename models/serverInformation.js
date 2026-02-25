const fs = require('fs');
const path = require('path');

const i = path.join(
  path.dirname(process.mainModule.filename),
  'data',
  'serverInformation.json'
);

module.exports = class ServerInformation {
  static getTotalPosts() {
    const data = fs.readFileSync(i);
    const parsedData = JSON.parse(data);
    return parsedData.howmany;
  }
};