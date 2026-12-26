import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,r as i}from"./Button-CE32lEfp.js";import{n as a,t as o}from"./target-size-CDXnB7gz.js";function s({variant:e,size:t,disabled:n=!1,...i}){return(0,c.jsx)(`a`,{"data-slot":`link-button`,"data-disabled":n?``:void 0,"aria-disabled":n,tabIndex:n?-1:i.tabIndex,className:r({variant:e,size:t}),...i})}var c;function l(){return(l=e((()=>{i(),c=n(),s.__docgenInfo={description:`ボタンの見た目のリンク。見た目の種類と大きさは Button と同じである。`,methods:[],displayName:`LinkButton`,props:{variant:{required:!1,tsType:{name:`union`,raw:`"default" | "cta"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"cta"`}]},description:``},size:{required:!1,tsType:{name:`union`,raw:`"default" | "cta-sm" | "cta-md" | "cta-lg" | "cta-hero"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"cta-sm"`},{name:`literal`,value:`"cta-md"`},{name:`literal`,value:`"cta-lg"`},{name:`literal`,value:`"cta-hero"`}]},description:``},disabled:{required:!1,tsType:{name:`boolean`},description:"true なら、押せない見た目にし、`aria-disabled` を付けてタブの順から外す。",defaultValue:{value:`false`,computed:!1}}}}})))()}var u=t({Active:()=>S,Cta:()=>y,Default:()=>g,Disabled:()=>_,Focused:()=>b,FocusedOnInverse:()=>x,Hover:()=>C,LongLabel:()=>v,__namedExportsOrder:()=>w,default:()=>h}),d,f,p,m,h,g,_,v,y,b,x,S,C,w;function T(){return(T=e((()=>{l(),a(),d=n(),{expect:f,userEvent:p,within:m}=__STORYBOOK_MODULE_TEST__,h={title:`コンポーネント/Base/LinkButton`,component:s,args:{href:`#`,children:`Link button`}},g={play:async({canvasElement:e})=>{await o(m(e).getByRole(`link`))}},_={args:{disabled:!0,children:`Disabled link`}},v={args:{children:`図面が固まっていない段階の相談も受け付けているリンクボタン`}},y={render:()=>(0,d.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,d.jsx)(s,{href:`#`,variant:`cta`,size:`cta-sm`,children:`cta-sm`}),(0,d.jsx)(s,{href:`#`,variant:`cta`,size:`cta-lg`,children:`cta-lg`}),(0,d.jsx)(s,{href:`#`,variant:`cta`,size:`cta-hero`,children:`cta-hero`})]}),play:async({canvasElement:e})=>{for(let t of m(e).getAllByRole(`link`))await o(t)}},b={play:async({canvasElement:e})=>{await p.tab(),await f(m(e).getByRole(`link`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},x={render:e=>(0,d.jsx)(`div`,{className:`surface-inverse bg-surface-canvas p-8`,children:(0,d.jsx)(s,{...e,variant:`cta`})}),play:async({canvasElement:e})=>{await p.tab(),await f(m(e).getByRole(`link`)).toHaveFocus(),await new Promise(e=>setTimeout(e,400))}},S={parameters:{pseudo:{active:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},C={parameters:{pseudo:{hover:!0}},play:async()=>{await new Promise(e=>setTimeout(e,400))}},w=[`Default`,`Disabled`,`LongLabel`,`Cta`,`Focused`,`FocusedOnInverse`,`Active`,`Hover`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  /** 標準リンクボタンのタップ領域が最小サイズ基準を満たすことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    await expectTargetSize(within(canvasElement).getByRole("link"));
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    children: "Disabled link"
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    children: "図面が固まっていない段階の相談も受け付けているリンクボタン"
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  /** リンク用途の CTA バリアント 3 サイズ（\`cta-sm\`・\`cta-lg\`・\`cta-hero\`）を並べて描画する。 */
  render: () => <div className="flex flex-wrap items-center gap-3">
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
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  /** Tab キーでフォーカスを当て、transition 完了（400ms）後の focus-ring 状態を整える。 */
  play: async ({
    canvasElement
  }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole("link")).toHaveFocus();
    // 表示の transition が終わるのを待つ
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  /** 暗い面（\`.surface-inverse\`）上に CTA リンクボタンを配置して描画する。 */
  render: args => <div className="surface-inverse bg-surface-canvas p-8">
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
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      active: true
    }
  },
  /** \`:active\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  parameters: {
    pseudo: {
      hover: true
    }
  },
  /** \`:hover\` の表示 transition が終わるまで 400ms 待つ。 */
  play: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
  }
}`,...C.parameters?.docs?.source}}}})))()}export{b as a,u as c,s as d,l as f,_ as i,v as l,y as n,x as o,g as r,C as s,S as t,T as u};