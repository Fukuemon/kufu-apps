import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{r,t as i}from"./Button-CE32lEfp.js";import{n as a,t as o}from"./story-frame.module-rA2NzRPi.js";import{n as s,t as c}from"./target-size-CDXnB7gz.js";var l=t({Active:()=>b,Cta:()=>v,Default:()=>h,Disabled:()=>g,Focused:()=>y,Hover:()=>x,LongLabel:()=>_,__namedExportsOrder:()=>S,default:()=>m}),u,d,f,p,m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{r(),o(),s(),u=n(),{expect:d,userEvent:f,within:p}=__STORYBOOK_MODULE_TEST__,m={title:`コンポーネント/Base/Button`,component:i,args:{children:`Button`}},h={play:async({canvasElement:e})=>{await c(p(e).getByRole(`button`))}},g={args:{disabled:!0,children:`Disabled`}},_={args:{children:`図面が固まっていない段階の加工・部品調達の相談をする`}},v={render:()=>(0,u.jsxs)(`div`,{className:a[`wrap-md`],children:[(0,u.jsx)(i,{variant:`cta`,size:`cta-sm`,children:`cta-sm`}),(0,u.jsx)(i,{variant:`cta`,size:`cta-md`,children:`cta-md`}),(0,u.jsx)(i,{variant:`cta`,size:`cta-lg`,children:`cta-lg`}),(0,u.jsx)(i,{variant:`cta`,size:`cta-hero`,children:`cta-hero`})]}),play:async({canvasElement:e})=>{for(let t of p(e).getAllByRole(`button`))await c(t)}},y={play:async({canvasElement:e})=>{await f.tab(),await d(p(e).getByRole(`button`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},b={parameters:{pseudo:{active:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},x={parameters:{pseudo:{hover:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},S=[`Default`,`Disabled`,`LongLabel`,`Cta`,`Focused`,`Active`,`Hover`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  /** 標準ボタンのタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    await expectTargetSize(within(canvasElement).getByRole("button"));
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    children: "Disabled"
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    children: "図面が固まっていない段階の加工・部品調達の相談をする"
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  /** CTA バリアントの 4 段階のサイズ（\`cta-sm\` 〜 \`cta-hero\`）を並べて描画する。 */
  render: () => <div className={storyFrame["wrap-md"]}>
      <Button variant="cta" size="cta-sm">
        cta-sm
      </Button>
      <Button variant="cta" size="cta-md">
        cta-md
      </Button>
      <Button variant="cta" size="cta-lg">
        cta-lg
      </Button>
      <Button variant="cta" size="cta-hero">
        cta-hero
      </Button>
    </div>,
  /** 描画したすべての CTA ボタンがタップ領域の最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    for (const button of within(canvasElement).getAllByRole("button")) {
      await expectTargetSize(button);
    }
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  /** Tab キーでフォーカスを当て、transition 完了（400ms）後の focus-ring 状態を整える。 */
  play: async ({
    canvasElement
  }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("button")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      active: true
    }
  },
  /** \`:active\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      hover: true
    }
  },
  /** \`:hover\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...x.parameters?.docs?.source}}}})))()}export{g as a,_ as c,h as i,C as l,l as n,y as o,v as r,x as s,b as t};