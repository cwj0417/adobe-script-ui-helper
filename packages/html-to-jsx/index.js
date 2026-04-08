const fs = require('fs');
const path = require('path');

// 支持的组件映射
const componentMap = {
  'group': 'group',
  'panel': 'panel',
  'button': 'button',
  'iconbutton': 'iconbutton',
  'input': 'edittext',
  'edittext': 'edittext',
  'editnumber': 'editnumber',
  'checkbox': 'checkbox',
  'radio': 'radiobutton',
  'radiobutton': 'radiobutton',
  'dropdown': 'dropdownlist',
  'dropdownlist': 'dropdownlist',
  'listbox': 'listbox',
  'slider': 'slider',
  'scrollbar': 'scrollbar',
  'progressbar': 'progressbar',
  'statictext': 'statictext',
  'image': 'image',
  'tabbedpanel': 'tabbedpanel',
  'treeview': 'treeview'
};

// 每个control type的参数配置
const controlConfigs = {
  button: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name']
  },
  checkbox: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name']
  },
  radiobutton: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name']
  },
  statictext: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name']
  },
  edittext: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name', 'multiline', 'scrolling']
  },
  editnumber: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name', 'min', 'max']
  },
  dropdownlist: {
    params: ['bounds', 'items', 'creation_props'],
    itemsParam: 'items',
    creationProps: ['name', 'items']
  },
  listbox: {
    params: ['bounds', 'items', 'creation_props'],
    itemsParam: 'items',
    creationProps: ['name', 'items']
  },
  slider: {
    params: ['bounds', 'value', 'minvalue', 'maxvalue', 'creation_props'],
    creationProps: ['name']
  },
  progressbar: {
    params: ['bounds', 'value', 'minvalue', 'maxvalue', 'creation_props'],
    creationProps: ['name']
  },
  scrollbar: {
    params: ['bounds', 'value', 'minvalue', 'maxvalue', 'creation_props'],
    creationProps: ['name']
  },
  iconbutton: {
    params: ['bounds', 'icon', 'creation_props'],
    creationProps: ['name']
  },
  image: {
    params: ['bounds', 'image', 'creation_props'],
    creationProps: ['name']
  },
  group: {
    params: ['bounds', 'text', 'creation_props'],
    creationProps: ['name', 'orientation', 'alignChildren', 'spacing', 'margins']
  },
  panel: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name', 'borderStyle']
  },
  tabbedpanel: {
    params: ['bounds', 'text', 'creation_props'],
    creationProps: ['name']
  },
  tab: {
    params: ['bounds', 'text', 'creation_props'],
    textParam: 'text',
    creationProps: ['name']
  },
  treeview: {
    params: ['bounds', 'items', 'creation_props'],
    creationProps: ['name']
  }
};

// 解析template标签内容
function parseTemplateContent(templateContent) {
  let scriptCode = '';
  
  // 移除换行和多余空格
  templateContent = templateContent.replace(/\s+/g, ' ').trim();
  
  // 递归解析函数
  function parseTag(markup, indentLevel = 0, currentParent = 'container', idToVarMap = {}) {
    let i = 0;
    let eventCodes = [];
    while (i < markup.length) {
      // 找到开始标签
      const startTagStart = markup.indexOf('<', i);
      if (startTagStart === -1) break;
      
      const startTagEnd = markup.indexOf('>', startTagStart);
      if (startTagEnd === -1) break;
      
      const startTag = markup.substring(startTagStart + 1, startTagEnd);
      
      // 解析标签名和属性
      const tagParts = startTag.split(/\s+/);
      const tagName = tagParts[0];
      
      // 移除标签名末尾的斜杠
      const cleanTagName = tagName.replace(/\/$/, '');
      
      // 检查是否为自闭合标签
      const isSelfClosing = tagName.endsWith('/') || startTag.endsWith('/');
      let content = '';
      let endTagEnd = startTagEnd + 1;
      
      if (!isSelfClosing) {
        // 找到结束标签 - 需要处理嵌套情况
        let endTagStart = markup.indexOf(`</${cleanTagName}>`, startTagEnd);
        if (endTagStart === -1) break;
        
        // 检查是否有嵌套的同名标签，需要匹配正确的结束标签
        let searchPos = startTagEnd;
        let depth = 1;
        while (depth > 0) {
          const nextStartTag = markup.indexOf(`<${cleanTagName}`, searchPos);
          const nextEndTag = markup.indexOf(`</${cleanTagName}>`, searchPos);
          
          if (nextEndTag === -1) break;
          
          if (nextStartTag !== -1 && nextStartTag < nextEndTag) {
            // 找到了开始标签，增加深度
            depth++;
            searchPos = nextStartTag + cleanTagName.length + 1;
          } else {
            // 找到了结束标签，减少深度
            depth--;
            if (depth === 0) {
              endTagStart = nextEndTag;
            } else {
              searchPos = nextEndTag + cleanTagName.length + 3;
            }
          }
        }
        
        endTagEnd = endTagStart + cleanTagName.length + 3;
        content = markup.substring(startTagEnd + 1, endTagStart).trim();
      }
      
      const scriptUIType = componentMap[cleanTagName] || cleanTagName;
      let varName = cleanTagName + Math.floor(Math.random() * 1000);
      let elementId = null;
      
      // 获取该control type的配置
      const config = controlConfigs[scriptUIType] || {
        params: ['bounds', 'text', 'creation_props'],
        textParam: 'text',
        creationProps: ['name']
      };
      
      // 解析所有属性
      const attributes = {};
      
      // 提取属性 - 改进的解析逻辑
      let iAttr = 1;
      while (iAttr < tagParts.length) {
        let attrPart = tagParts[iAttr];
        // 检查是否是属性开始
        const attrNameMatch = attrPart.match(/^(\w+)=/);
        if (attrNameMatch) {
          const attrName = attrNameMatch[1];
          // 提取属性值
          let attrValue = '';
          // 检查当前部分是否包含完整的属性值
          if (attrPart.includes('"')) {
            // 提取当前部分中的属性值
            const valueStart = attrPart.indexOf('"') + 1;
            const valueEnd = attrPart.lastIndexOf('"');
            if (valueEnd > valueStart) {
              attrValue = attrPart.substring(valueStart, valueEnd);
            } else {
              // 属性值跨多个部分
              attrValue += attrPart.substring(valueStart);
              iAttr++;
              while (iAttr < tagParts.length && !tagParts[iAttr].includes('"')) {
                attrValue += ' ' + tagParts[iAttr];
                iAttr++;
              }
              if (iAttr < tagParts.length) {
                const valueEnd = tagParts[iAttr].lastIndexOf('"');
                attrValue += ' ' + tagParts[iAttr].substring(0, valueEnd);
              }
            }
          }
          
          attributes[attrName] = attrValue;
        }
        iAttr++;
      }
      
      // 处理id属性
      if (attributes.id) {
        elementId = attributes.id;
        varName = attributes.id;
        idToVarMap[elementId] = varName;
      }
      
      // 处理文本内容
      if (!isSelfClosing && content && !content.includes('<')) {
        if (config.textParam) {
          attributes.text = content;
        }
      }
      
      // 根据配置生成参数
      const params = [];
      let creationProps = {};
      
      // 遍历配置的参数
      for (const paramName of config.params) {
        if (paramName === 'bounds') {
          params.push('undefined');
        } else if (paramName === 'text' && config.textParam === 'text') {
          if (attributes.text) {
            params.push(`'${attributes.text}'`);
          } else if (attributes.value) {
            params.push(`'${attributes.value}'`);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'items' && config.itemsParam === 'items') {
          if (attributes.items) {
            const items = attributes.items.split(',').map(item => `'${item.trim()}'`);
            params.push(`[${items.join(', ')}]`);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'value') {
          if (attributes.value) {
            params.push(attributes.value);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'minvalue') {
          if (attributes.minvalue) {
            params.push(attributes.minvalue);
          } else if (attributes.min) {
            params.push(attributes.min);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'maxvalue') {
          if (attributes.maxvalue) {
            params.push(attributes.maxvalue);
          } else if (attributes.max) {
            params.push(attributes.max);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'icon') {
          if (attributes.icon) {
            params.push(`'${attributes.icon}'`);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'image') {
          if (attributes.image) {
            params.push(`'${attributes.image}'`);
          } else {
            params.push('undefined');
          }
        } else if (paramName === 'creation_props') {
          // 处理creation properties
          if (elementId) {
            creationProps.name = elementId;
          }
          
          // 添加其他creation properties
          for (const propName of config.creationProps) {
            if (propName !== 'name' && attributes[propName]) {
              creationProps[propName] = attributes[propName];
            }
          }
          
          // 如果有creation properties，添加到参数列表
          if (Object.keys(creationProps).length > 0) {
            const propsStr = Object.entries(creationProps)
              .map(([key, value]) => `${key}: '${value}'`)
              .join(', ');
            params.push(`{ ${propsStr} }`);
          }
        }
      }
      
      // 生成创建代码
      const paramsStr = params.filter(p => p).join(', ');
      scriptCode += ' '.repeat(indentLevel * 2) + `var ${varName} = ${currentParent}.add('${scriptUIType}', ${paramsStr})\n`;
      
      // 处理事件属性
      if (attributes.onClick) {
        const eventCode = ' '.repeat(indentLevel * 2) + `${varName}.onClick = ${attributes.onClick};\n`;
        eventCodes.push(eventCode);
      }
      if (attributes.onChange) {
        const eventCode = ' '.repeat(indentLevel * 2) + `${varName}.onChange = ${attributes.onChange};\n`;
        eventCodes.push(eventCode);
      }
      if (attributes.onChanging) {
        const eventCode = ' '.repeat(indentLevel * 2) + `${varName}.onChanging = ${attributes.onChanging};\n`;
        eventCodes.push(eventCode);
      }
      
      // 添加事件处理代码
      if (eventCodes && eventCodes.length > 0) {
        scriptCode += eventCodes.join('');
        eventCodes = [];
      }
      
      // 处理子标签
      if (content.includes('<')) {
        parseTag(content, indentLevel + 1, varName, idToVarMap);
      }
      
      i = endTagEnd;
    }
  }
  
  // 开始解析
  parseTag(templateContent);
  
  return scriptCode;
}

// 简单的标记语言解析器
function parseMarkupToScriptUI(markup) {
  // 先提取script标签内容（可能在template标签之外）
  const scriptMatch = markup.match(/<script>([\s\S]*?)<\/script>/);
  let scriptContent = '';
  if (scriptMatch) {
    scriptContent = scriptMatch[1].trim();
  }
  
  // 提取template标签内容
  const templateMatch = markup.match(/<template>([\s\S]*?)<\/template>/);
  let templateContent = '';
  if (templateMatch) {
    templateContent = templateMatch[1];
  } else {
    // 如果没有template标签，使用整个文件内容
    // 但要移除script标签
    if (scriptMatch) {
      templateContent = markup.replace(/<script>[\s\S]*?<\/script>/, '').trim();
    } else {
      templateContent = markup.trim();
    }
  }
  
  // 解析template内容
  const scriptCode = parseTemplateContent(templateContent);
  
  return { scriptCode, scriptContent };
}

// 主函数
function main() {
  // 读取.html文件
  const currentDir = process.cwd();
  const files = fs.readdirSync(currentDir);
  const htmlFiles = files.filter(file => file.endsWith('.html'));
  
  if (htmlFiles.length === 0) {
    console.log('No .html files found in current directory');
    return;
  }
  
  // 处理每个.html文件
  htmlFiles.forEach(htmlFile => {
    const inputPath = path.join(currentDir, htmlFile);
    const outputPath = path.join(currentDir, htmlFile.replace('.html', '.jsx'));
    
    // 读取输入文件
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
    console.log(`Generated ${htmlFile.replace('.html', '.jsx')}`);
  });
}

// 导出函数
module.exports = {
  parseMarkupToScriptUI,
  main
};

// 如果直接运行，执行主函数
if (require.main === module) {
  main();
}