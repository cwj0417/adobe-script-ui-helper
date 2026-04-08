# Adobe ScriptUI Builder

A tool that converts Vue-like markup language to Adobe Script UI code (.jsx files).

## Why Use This Approach?

Writing Adobe Script UI code using markup language offers significant advantages over traditional approaches:

### 1. **Improved Readability**
- **Declarative Syntax**: Define UI structure using intuitive HTML-like tags instead of imperative JavaScript code
- **Clear Hierarchy**: The nested structure of tags naturally represents the UI hierarchy, making it easy to understand the layout
- **Separation of Concerns**: UI structure is separated from event handling logic, making code easier to navigate

### 2. **Better Maintainability**
- **Easier Modifications**: Changing UI layout is as simple as moving tags around, without worrying about variable names and object references
- **Reduced Boilerplate**: No need to manually write repetitive `add()` calls and variable declarations
- **Consistent Structure**: The markup format enforces a consistent code structure across projects

### 3. **Faster Development**
- **Syntax Highlighting**: Using `.html` extension provides syntax highlighting in most editors
- **Live Preview**: The watcher module automatically regenerates code when files change
- **Less Debugging**: Fewer opportunities for typos and reference errors

### 4. **Team Collaboration**
- **Lower Learning Curve**: Team members familiar with HTML can quickly understand the UI structure
- **Code Reviews**: Easier to review UI changes when the structure is clearly visible
- **Documentation**: The markup itself serves as documentation for the UI layout

### Example Comparison

**Traditional Approach:**
```javascript
var container = this instanceof Panel ? this : new Window("palette", "UI");
var panel1 = container.add('panel', undefined, 'Settings');
var group1 = panel1.add('group', undefined);
var statictext1 = group1.add('statictext', undefined, 'Value:');
var input1 = group1.add('edittext', undefined, '100');
var button1 = group1.add('button', undefined, 'Apply');
button1.onClick = function() {
  alert(input1.text);
};
```

**Markup Approach:**
```xml
<template>
  <panel text="Settings">
    <group>
      <statictext>Value:</statictext>
      <input id="valueInput" value="100" />
      <button id="applyButton" onClick="handleApply">Apply</button>
    </group>
  </panel>
</template>

<script>
function handleApply() {
  alert(valueInput.text);
}
</script>
```

The markup approach is clearer, more maintainable, and easier to modify.

## Features

- Define Adobe Script UI interfaces using markup language
- Support for common UI components: container, group, panel, button, input, checkbox, radio, dropdown, slider, statictext, and more
- Support for properties and event handling
- Automatically generate Adobe Script UI code
- Flexible parameter configuration system for different control types

## Installation

1. Make sure Node.js is installed
2. Run in the project directory:

```bash
npm install
```

## Usage

1. Create a file with the `.html` extension and define the UI structure using markup language (the `.html` extension is used for syntax highlighting in editors)
2. Run the conversion script:

```bash
npm run build
```

3. The script will generate the corresponding `.jsx` file, which can be used directly in Adobe After Effects

## Markup Language Syntax

### Basic Structure

You can use `<template>` and `<script>` tags to organize your UI and event handling code:

```xml
<template>
  <container>
    <group>
      <statictext>Enter value:</statictext>
      <input id="valueInput" value="100" />
      <button id="testButton" onClick="handleClick">Test</button>
    </group>
    <group>
      <checkbox id="enableCheckbox">Enable</checkbox>
      <radio id="option1">Option 1</radio>
      <radio id="option2">Option 2</radio>
    </group>
  </container>
</template>

<script>
function handleClick() {
  // Use element IDs directly in functions
  alert('Value: ' + valueInput.text);
}
</script>
```

### Supported Components

- `container` - Root container (converted to group)
- `group` - Group container
- `panel` - Panel container
- `button` - Button control
- `iconbutton` - Icon button control
- `input` / `edittext` - Editable text field
- `editnumber` - Editable number field
- `checkbox` - Checkbox control
- `radio` / `radiobutton` - Radio button control
- `dropdown` / `dropdownlist` - Dropdown list control
- `listbox` - List box control
- `slider` - Slider control
- `scrollbar` - Scrollbar control
- `progressbar` - Progress bar control
- `statictext` - Static text control
- `image` - Image control
- `tabbedpanel` - Tabbed panel control
- `treeview` - Tree view control

### Supported Properties

#### Common Properties

- `id` - Component name (corresponds to the name property in Adobe Script UI and used as variable name)
- `onClick` - Click event handling code or function name
- `onChange` - Change event handling code or function name
- `onChanging` - Changing event handling code or function name

#### Component-Specific Properties

**Text Components (button, statictext, checkbox, radiobutton, panel, tab)**
- `text` or tag content - Component text

**Input Components (edittext, editnumber)**
- `value` - Default value for input fields
- `multiline` - Multiline text input (edittext only)
- `scrolling` - Enable scrolling (edittext only)
- `min` - Minimum value (editnumber only)
- `max` - Maximum value (editnumber only)

**Dropdown/List Components (dropdownlist, listbox)**
- `items` - Array of items (comma-separated)

**Slider/Progress Components (slider, progressbar, scrollbar)**
- `value` - Initial value
- `minvalue` or `min` - Minimum value
- `maxvalue` or `max` - Maximum value

**Icon/Image Components (iconbutton, image)**
- `icon` - Icon path (iconbutton only)
- `image` - Image path (image only)

**Container Components (group, panel)**
- `orientation` - Layout orientation
- `alignChildren` - Children alignment
- `spacing` - Spacing between children
- `margins` - Container margins
- `borderStyle` - Border style (panel only)

## Examples

### Input File (`example.html`)

```xml
<template>
  <tabbedpanel>
    <tab text="弹性表达式">
      <group orientation="stack">
        <group>
          <statictext>选择应用的属性</statictext>
          <radio id="option1">缩放</radio>
          <radio id="option2">旋转</radio>
        </group>
        <group>
          <statictext>振幅</statictext>
          <input id="valueInput" value="30" />
        </group>
        <group>
          <statictext>频率</statictext>
          <input id="valueInput2" value="50" />
        </group>
        <button id="testButton" onClick="applyExpression">应用</button>
      </group>
    </tab>
    <tab text="从ai导入文件">
      <statictext>从ai导入文件</statictext>
    </tab>
    <tab text="其他表达式">
      <statictext>其他表达式内容</statictext>
    </tab>
    <tab text="其他功能">
      <statictext>其他功能</statictext>
    </tab>
  </tabbedpanel>
</template>

<script>
function applyExpression() {
  app.project.item(1).layer(1).scale.expression = '[time * ' + valueInput.text + ', time * 100]';
}
</script>
```

### Generated Output File (`example.jsx`)

```javascript
var container = this instanceof Panel ? this : new Window("palette", "UI");

var tabbedpanel151 = container.add('tabbedpanel', undefined)
  var tab102 = tabbedpanel151.add('tab', undefined, '弹性表达式')
    var group234 = tab102.add('group', undefined, { orientation: 'stack' })
      var group834 = group234.add('group', undefined)
        var statictext508 = group834.add('statictext', undefined, '选择应用的属性')
        var option1 = group834.add('radiobutton', undefined, '缩放', { name: 'option1' })
        var option2 = group834.add('radiobutton', undefined, '旋转', { name: 'option2' })
      var group59 = group234.add('group', undefined)
        var statictext995 = group59.add('statictext', undefined, '振幅')
        var valueInput = group59.add('edittext', undefined, '30', { name: 'valueInput' })
      var group224 = group234.add('group', undefined)
        var statictext717 = group224.add('statictext', undefined, '频率')
        var valueInput2 = group224.add('edittext', undefined, '50', { name: 'valueInput2' })
      var testButton = group234.add('button', undefined, '应用', { name: 'testButton' })
      testButton.onClick = applyExpression;
  var tab254 = tabbedpanel151.add('tab', undefined, '从ai导入文件')
    var statictext828 = tab254.add('statictext', undefined, '从ai导入文件')
  var tab461 = tabbedpanel151.add('tab', undefined, '其他表达式')
    var statictext854 = tab461.add('statictext', undefined, '其他表达式内容')
  var tab883 = tabbedpanel151.add('tab', undefined, '其他功能')
    var statictext501 = tab883.add('statictext', undefined, '其他功能')

function applyExpression() {
  app.project.item(1).layer(1).scale.expression = '[time * ' + valueInput.text + ', time * 100]';
}

if ( container instanceof Window ) {
    container.show();
} else {
    container.layout.layout(true)
    container.layout.resize()
}
```

## Notes

- The `container` tag is converted to a `group` component in Adobe Script UI
- The `input` tag is converted to an `edittext` component
- Event handling code can be specified as inline code or as a function name that references a function defined in the `<script>` tag
- Component text content can be specified through tag content or `text`/`label` attributes
- Component IDs are used as variable names in the generated code, so you can directly reference elements by their ID in event handler functions
- The `<template>` tag is used to define the UI structure, and the `<script>` tag is used to define event handling functions
- Each control type has its own parameter configuration, which determines how HTML attributes are mapped to Adobe Script UI parameters

## Parameter Configuration System

The tool uses a flexible parameter configuration system that maps HTML attributes to Adobe Script UI parameters. Each control type has its own configuration that defines:

1. **Parameter order**: The order in which parameters are passed to the `add()` method
2. **Text parameter**: Which parameter should receive text content
3. **Creation properties**: Which properties should be included in the creation properties object

For example:
- `button` has parameters: `bounds`, `text`, `creation_props`
- `dropdownlist` has parameters: `bounds`, `items`, `creation_props`
- `slider` has parameters: `bounds`, `value`, `minvalue`, `maxvalue`, `creation_props`

This allows the tool to generate correct Adobe Script UI code for each control type.

## Extending

You can add new component mappings by modifying the `componentMap` object, or extend the property handling logic to support more features. You can also add new control type configurations to the `controlConfigs` object to support additional Adobe Script UI controls.
