const fs = require('fs')
const path = require('path')

const directoryPath = path.join(__dirname, 'web')
const publicPath = path.join(__dirname, 'public')

// 读取目录
fs.readdir(directoryPath, (err, files) => {
  if (err) {
    return console.error('Unable to scan directory: ' + err)
  }

  // 过滤出所有 .js 文件并删除
  files.forEach((file) => {
    if (path.extname(file) === '.js') {
      const filePath = path.join(directoryPath, file)
      fs.unlink(filePath, (err) => {
        if (err) {
          return console.error('Error deleting file: ' + err)
        }
        console.log(`Deleted file: ${filePath}`)
      })
    }
  })
})

fs.readdir(publicPath, (err, files) => {
  if (err) {
    return console.error('Unable to scan directory: ' + err)
  }

  // 过滤出所有 .js 文件并copy
  files.forEach((file) => {
    if (path.extname(file) === '.js') {
      const filePath = path.join(publicPath, file)
      fs.copyFileSync(filePath, path.join(directoryPath, "static", "web", "js", file))
    }
  })
})

const indexFile = path.join(directoryPath, "index.html")
// 读取文件
fs.readFile(indexFile, 'utf8', (err, data) => {
  if (err) {
    console.error('读取文件失败:', err);
    return;
  }

  // 修改内容
  const newContent = data
  .replace('./watermark.js', '/static/web/js/watermark.js')
  .replace('./jspdf.umd.min.js', '/static/web/js/jspdf.umd.min.js')
  .replace('./html2canvas.min.js', '/static/web/js/html2canvas.min.js');

  // 写入修改后的内容
  fs.writeFile(indexFile, newContent, 'utf8', (err) => {
    if (err) {
      console.error('写入文件失败:', err);
      return;
    }
    console.log('文件修改成功');
  });
});