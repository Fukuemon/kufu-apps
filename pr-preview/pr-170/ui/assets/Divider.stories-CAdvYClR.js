import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./clsx-DSXoiAHx.js";import{n as a,t as o}from"./story-frame.module-rA2NzRPi.js";var s,c,l,u;function d(){return(d=e((()=>{s=`_root_15fr2_3`,c=`_horizontal_15fr2_10`,l=`_vertical_15fr2_15`,u={root:s,horizontal:c,vertical:l}})))()}function f({orientation:e=`horizontal`,...t}){return(0,p.jsx)(`hr`,{"data-slot":`divider`,"aria-orientation":e,className:i(u.root,e===`horizontal`?u.horizontal:u.vertical),...t})}var p;function m(){return(m=e((()=>{r(),d(),p=n(),f.__docgenInfo={description:`内容の区切りの線。`,methods:[],displayName:`Divider`,props:{orientation:{required:!1,tsType:{name:`union`,raw:`"horizontal" | "vertical"`,elements:[{name:`literal`,value:`"horizontal"`},{name:`literal`,value:`"vertical"`}]},description:`線の向き。vertical は、横に並べた要素の間に、親の高さの縦の線を引く。`,defaultValue:{value:`"horizontal"`,computed:!1}}}}})))()}var h=t({Default:()=>v,Vertical:()=>y,__namedExportsOrder:()=>b,default:()=>_}),g,_,v,y,b;function x(){return(x=e((()=>{m(),o(),g=n(),_={title:`コンポーネント/Base/Divider`,component:f},v={render:()=>(0,g.jsxs)(`div`,{className:a[`divider-stack`],children:[(0,g.jsx)(`p`,{className:a[`divider-text`],children:`Content above the separator.`}),(0,g.jsx)(f,{}),(0,g.jsx)(`p`,{className:a[`divider-text`],children:`Content below the separator.`})]})},y={render:()=>(0,g.jsxs)(`div`,{className:a[`divider-row`],children:[(0,g.jsx)(`span`,{children:`First`}),(0,g.jsx)(f,{orientation:`vertical`}),(0,g.jsx)(`span`,{children:`Second`})]})},b=[`Default`,`Vertical`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  /** 上下の段落の間に水平の区切り線を描画する。 */
  render: () => <div className={storyFrame["divider-stack"]}>
      <p className={storyFrame["divider-text"]}>Content above the separator.</p>
      <Divider />
      <p className={storyFrame["divider-text"]}>Content below the separator.</p>
    </div>
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  /** 横並びの項目間に高さ 3rem 枠内の垂直区切り線を描画する。 */
  render: () => <div className={storyFrame["divider-row"]}>
      <span>First</span>
      <Divider orientation="vertical" />
      <span>Second</span>
    </div>
}`,...y.parameters?.docs?.source}}}})))()}export{f as a,x as i,h as n,m as o,y as r,v as t};