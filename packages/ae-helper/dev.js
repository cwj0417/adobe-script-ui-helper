const { watchFiles } = require('@adobe-scriptui/watcher');
const path = require('path');

// 启动开发模式
function startDev() {
  // 监视当前目录
  const watcher = watchFiles(__dirname);
  
  console.log('AE Helper dev mode started. Watching for changes...');
  
  // 处理进程终止
  process.on('SIGINT', () => {
    console.log('Stopping watcher...');
    watcher.close();
    process.exit(0);
  });
}

// 启动开发模式
startDev();