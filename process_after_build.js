const fs = require('fs')
const path = require('path')

const directoryPath = path.join(__dirname, 'web')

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
