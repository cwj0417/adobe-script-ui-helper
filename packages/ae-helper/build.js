const { parseMarkupToScriptUI } = require('@adobe-scriptui/html-to-jsx');
const fs = require('fs');
const path = require('path');

// 构建函数
function build() {
  // 读取ae-helper.html文件
  const inputPath = path.join(__dirname, 'ae-helper.html');
  const outputPath = path.join(__dirname, 'ae-helper.jsx');
  
  try {
    // 读取文件内容
    const markup = fs.readFileSync(inputPath, 'utf8');
    
    // 解析标记语言
    const { scriptCode, scriptContent } = parseMarkupToScriptUI(markup);
    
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
    console.error(`Error building AE Helper:`, error.message);
  }
}

// 执行构建
build();