const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const { parseMarkupToScriptUI } = require('@adobe-scriptui/html-to-jsx');

// 处理文件
function processFile(filePath) {
  try {
    // 读取文件内容
    const markup = fs.readFileSync(filePath, 'utf8');
    
    // 解析标记语言
    const { scriptCode, scriptContent } = parseMarkupToScriptUI(markup);
    
    // 生成输出路径
    const outputPath = filePath.replace('.html', '.jsx');
    
    // 生成输出代码
    let outputCode = `var container = this instanceof Panel ? this : new Window("palette", "UI");\n\n`;
    outputCode += scriptCode;
    
    // 添加script内容
    if (scriptContent) {
      outputCode += `\n${scriptContent}\n`;
    }
    
    outputCode += `\nif ( container instanceof Window ) {\n    container.show();\n} else {\n    container.layout.layout(true)\n    container.layout.resize()\n}`;
    
    // 写入输出文件
    fs.writeFileSync(outputPath, outputCode);
    console.log(`Generated ${outputPath}`);
  } catch (error) {
    console.error(`Error processing file ${filePath}:`, error.message);
  }
}

// 监视文件变化
function watchFiles(directory = '.') {
  // 监视当前目录及其子目录的.html文件
  const watcher = chokidar.watch(path.join(directory, '**/*.html'), {
    ignored: /node_modules/,
    persistent: true
  });

  console.log(`Watching for HTML file changes in ${directory}...`);

  // 当文件添加或更改时
  watcher.on('change', (filePath) => {
    console.log(`File changed: ${filePath}`);
    processFile(filePath);
  });

  watcher.on('add', (filePath) => {
    console.log(`File added: ${filePath}`);
    processFile(filePath);
  });

  // 初始处理所有已存在的.html文件
  const files = fs.readdirSync(directory, { recursive: true });
  const htmlFiles = files.filter(file => file.endsWith('.html'));
  htmlFiles.forEach(filePath => {
    processFile(path.join(directory, filePath));
  });

  return watcher;
}

// 导出函数
module.exports = {
  watchFiles,
  processFile
};

// 如果直接运行，执行监视
if (require.main === module) {
  watchFiles();
}