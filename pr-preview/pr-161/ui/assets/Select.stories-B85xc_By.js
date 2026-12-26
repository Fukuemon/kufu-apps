import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./story-frame.module-rA2NzRPi.js";import{n as a,t as o}from"./target-size-CDXnB7gz.js";import{n as s,t as c}from"./Select-D3s5L4wO.js";var l=t({Default:()=>h,Disabled:()=>v,Focused:()=>x,Hover:()=>b,Invalid:()=>_,LongItems:()=>y,Placeholder:()=>g,__namedExportsOrder:()=>S,default:()=>m}),u,d,f,p,m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{s(),i(),a(),u=n(),{expect:d,userEvent:f,within:p}=__STORYBOOK_MODULE_TEST__,m={title:`コンポーネント/Base/Select`,component:c,decorators:[e=>(0,u.jsx)(`div`,{className:r[`width-72`],children:(0,u.jsx)(e,{})})]},h={render:()=>(0,u.jsxs)(c,{defaultValue:`option-a`,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,u.jsx)(`option`,{value:`option-b`,children:`Option B`}),(0,u.jsx)(`option`,{value:`option-c`,children:`Option C`})]}),play:async({canvasElement:e})=>{await o(p(e).getByRole(`combobox`))}},g={render:()=>(0,u.jsxs)(c,{defaultValue:``,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:``,disabled:!0,children:`未選択 (placeholder 表示)`}),(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`})]})},_={render:()=>(0,u.jsxs)(c,{defaultValue:`option-a`,"aria-invalid":!0,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,u.jsx)(`option`,{value:`option-b`,children:`Option B`})]})},v={render:()=>(0,u.jsx)(c,{defaultValue:`option-a`,disabled:!0,"aria-label":`選択肢`,children:(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`})})},y={render:()=>(0,u.jsxs)(c,{defaultValue:`long-a`,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:`long-a`,children:`空圧・油圧・真空機器と関連する周辺制御機器および配管部材一式`}),(0,u.jsx)(`option`,{value:`long-b`,children:`駆動・変減速機器 (モーター、変減速機、制御機器などの駆動系主要機器)`})]})},b={render:()=>(0,u.jsxs)(c,{defaultValue:`option-a`,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,u.jsx)(`option`,{value:`option-b`,children:`Option B`})]}),parameters:{pseudo:{hover:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},x={render:()=>(0,u.jsxs)(c,{defaultValue:`option-a`,"aria-label":`選択肢`,children:[(0,u.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,u.jsx)(`option`,{value:`option-b`,children:`Option B`})]}),play:async({canvasElement:e})=>{await f.tab(),await d(p(e).getByRole(`combobox`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},S=[`Default`,`Placeholder`,`Invalid`,`Disabled`,`LongItems`,`Hover`,`Focused`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  /** 3 つの選択肢を持つ既定状態の Select を描画する。 */
  render: () => <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
      <option value="option-c">Option C</option>
    </Select>,
  /** Select のタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    await expectTargetSize(within(canvasElement).getByRole("combobox"));
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  /** 未選択の無効オプションを先頭に置いた placeholder 状態の Select を描画する。 */
  render: () => <Select defaultValue="" aria-label="選択肢">
      <option value="" disabled>
        未選択 (placeholder 表示)
      </option>
      <option value="option-a">Option A</option>
    </Select>
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  /** \`aria-invalid\` を付けたエラー状態の Select を描画する。 */
  render: () => <Select defaultValue="option-a" aria-invalid aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  /** 操作不可（\`disabled\`）の Select を描画する。 */
  render: () => <Select defaultValue="option-a" disabled aria-label="選択肢">
      <option value="option-a">Option A</option>
    </Select>
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  /** 幅 18rem 内で長い選択肢文字列の表示崩れを確認するため描画する。 */
  render: () => <Select defaultValue="long-a" aria-label="選択肢">
      <option value="long-a">
        空圧・油圧・真空機器と関連する周辺制御機器および配管部材一式
      </option>
      <option value="long-b">
        駆動・変減速機器 (モーター、変減速機、制御機器などの駆動系主要機器)
      </option>
    </Select>
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  /** \`:hover\` 疑似状態確認用の Select を描画する。 */
  render: () => <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>,
  parameters: {
    pseudo: {
      hover: true
    }
  },
  /** 枠線の色変化 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  /** フォーカス状態確認用の Select を描画する。 */
  render: () => <Select defaultValue="option-a" aria-label="選択肢">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>,
  /** Tab キーで Select にフォーカスを当て、transition 完了まで 400ms 待つ。 */
  play: async ({
    canvasElement
  }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("combobox")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...x.parameters?.docs?.source}}}})))()}export{_ as a,l as c,b as i,C as l,v as n,y as o,x as r,g as s,h as t};