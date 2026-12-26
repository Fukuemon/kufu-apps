import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./clsx-DSXoiAHx.js";import{n as a,r as o}from"./Button-CE32lEfp.js";import{n as s,t as c}from"./story-frame.module-rA2NzRPi.js";import{n as l,t as u}from"./target-size-CDXnB7gz.js";function d({variant:e,size:t,disabled:n=!1,...r}){return(0,f.jsx)(`a`,{"data-slot":`link-button`,"data-disabled":n?``:void 0,"aria-disabled":n,tabIndex:n?-1:r.tabIndex,className:a({variant:e,size:t}),...r})}var f;function p(){return(p=e((()=>{o(),f=n(),d.__docgenInfo={description:`ボタンの見た目のリンク。見た目の種類と大きさは Button と同じである。`,methods:[],displayName:`LinkButton`,props:{variant:{required:!1,tsType:{name:`union`,raw:`"default" | "cta"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"cta"`}]},description:``},size:{required:!1,tsType:{name:`union`,raw:`"default" | "cta-sm" | "cta-md" | "cta-lg" | "cta-hero"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"cta-sm"`},{name:`literal`,value:`"cta-md"`},{name:`literal`,value:`"cta-lg"`},{name:`literal`,value:`"cta-hero"`}]},description:``},disabled:{required:!1,tsType:{name:`boolean`},description:"true なら、押せない見た目にし、`aria-disabled` を付けてタブの順から外す。",defaultValue:{value:`false`,computed:!1}}}}})))()}var m=t({Active:()=>E,Cta:()=>C,Default:()=>b,Disabled:()=>x,Focused:()=>w,FocusedOnInverse:()=>T,Hover:()=>D,LongLabel:()=>S,__namedExportsOrder:()=>O,default:()=>y}),h,g,_,v,y,b,x,S,C,w,T,E,D,O;function k(){return(k=e((()=>{r(),p(),c(),l(),h=n(),{expect:g,userEvent:_,within:v}=__STORYBOOK_MODULE_TEST__,y={title:`コンポーネント/Base/LinkButton`,component:d,args:{href:`#`,children:`Link button`}},b={play:async({canvasElement:e})=>{await u(v(e).getByRole(`link`))}},x={args:{disabled:!0,children:`Disabled link`}},S={args:{children:`図面が固まっていない段階の相談も受け付けているリンクボタン`}},C={render:()=>(0,h.jsxs)(`div`,{className:s[`wrap-md`],children:[(0,h.jsx)(d,{href:`#`,variant:`cta`,size:`cta-sm`,children:`cta-sm`}),(0,h.jsx)(d,{href:`#`,variant:`cta`,size:`cta-lg`,children:`cta-lg`}),(0,h.jsx)(d,{href:`#`,variant:`cta`,size:`cta-hero`,children:`cta-hero`})]}),play:async({canvasElement:e})=>{for(let t of v(e).getAllByRole(`link`))await u(t)}},w={play:async({canvasElement:e})=>{await _.tab(),await g(v(e).getByRole(`link`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},T={render:e=>(0,h.jsx)(`div`,{className:i(`surface-inverse`,s[`inverse-stage`]),children:(0,h.jsx)(d,{...e,variant:`cta`})}),play:async({canvasElement:e})=>{await _.tab(),await g(v(e).getByRole(`link`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},E={parameters:{pseudo:{active:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},D={parameters:{pseudo:{hover:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},O=[`Default`,`Disabled`,`LongLabel`,`Cta`,`Focused`,`FocusedOnInverse`,`Active`,`Hover`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  /** 標準リンクボタンのタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    await expectTargetSize(within(canvasElement).getByRole("link"));
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    children: "Disabled link"
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    children: "図面が固まっていない段階の相談も受け付けているリンクボタン"
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  /** リンク用途の CTA バリアント 3 サイズ（\`cta-sm\`・\`cta-lg\`・\`cta-hero\`）を並べて描画する。 */
  render: () => <div className={storyFrame["wrap-md"]}>
      <LinkButton href="#" variant="cta" size="cta-sm">
        cta-sm
      </LinkButton>
      <LinkButton href="#" variant="cta" size="cta-lg">
        cta-lg
      </LinkButton>
      <LinkButton href="#" variant="cta" size="cta-hero">
        cta-hero
      </LinkButton>
    </div>,
  /** 描画したすべての CTA リンクボタンがタップ領域の最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    for (const link of within(canvasElement).getAllByRole("link")) {
      await expectTargetSize(link);
    }
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  /** Tab キーでフォーカスを当て、transition 完了（400ms）後の focus-ring 状態を整える。 */
  play: async ({
    canvasElement
  }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  /** 暗い面（\`.surface-inverse\`）上に CTA リンクボタンを配置して描画する。 */
  render: args => <div className={clsx("surface-inverse", storyFrame["inverse-stage"])}>
      <LinkButton {...args} variant="cta" />
    </div>,
  /** Tab キーで暗い面上のリンクボタンへフォーカスを当て、transition 完了まで 400ms 待つ。 */
  play: async ({
    canvasElement
  }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      active: true
    }
  },
  /** \`:active\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      hover: true
    }
  },
  /** \`:hover\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...D.parameters?.docs?.source}}}})))()}export{w as a,m as c,d,p as f,x as i,S as l,C as n,T as o,b as r,D as s,E as t,k as u};