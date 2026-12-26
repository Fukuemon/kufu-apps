import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./clsx-DSXoiAHx.js";var a,o,s,c;function l(){return(l=e((()=>{a=`_root_15fr2_3`,o=`_horizontal_15fr2_10`,s=`_vertical_15fr2_15`,c={root:a,horizontal:o,vertical:s}})))()}function u({orientation:e=`horizontal`,...t}){return(0,d.jsx)(`hr`,{"data-slot":`divider`,"aria-orientation":e,className:i(c.root,e===`horizontal`?c.horizontal:c.vertical),...t})}var d;function f(){return(f=e((()=>{r(),l(),d=n(),u.__docgenInfo={description:`内容の区切りの線。`,methods:[],displayName:`Divider`,props:{orientation:{required:!1,tsType:{name:`union`,raw:`"horizontal" | "vertical"`,elements:[{name:`literal`,value:`"horizontal"`},{name:`literal`,value:`"vertical"`}]},description:`線の向き。vertical は、横に並べた要素の間に、親の高さの縦の線を引く。`,defaultValue:{value:`"horizontal"`,computed:!1}}}}})))()}var p=t({Default:()=>g,Vertical:()=>_,__namedExportsOrder:()=>v,default:()=>h}),m,h,g,_,v;function y(){return(y=e((()=>{f(),m=n(),h={title:`コンポーネント/Base/Divider`,component:u},g={render:()=>(0,m.jsxs)(`div`,{className:`grid max-w-md gap-4`,children:[(0,m.jsx)(`p`,{className:`text-body text-text-secondary`,children:`Content above the separator.`}),(0,m.jsx)(u,{}),(0,m.jsx)(`p`,{className:`text-body text-text-secondary`,children:`Content below the separator.`})]})},_={render:()=>(0,m.jsxs)(`div`,{className:`flex h-12 items-center gap-4 text-body text-text-secondary`,children:[(0,m.jsx)(`span`,{children:`First`}),(0,m.jsx)(u,{orientation:`vertical`}),(0,m.jsx)(`span`,{children:`Second`})]})},v=[`Default`,`Vertical`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  /** 上下の段落の間に水平の区切り線を描画する。 */
  render: () => <div className="grid max-w-md gap-4">
      <p className="text-body text-text-secondary">
        Content above the separator.
      </p>
      <Divider />
      <p className="text-body text-text-secondary">
        Content below the separator.
      </p>
    </div>
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  /** 横並びの項目間に高さ 3rem 枠内の垂直区切り線を描画する。 */
  render: () => <div className="flex h-12 items-center gap-4 text-body text-text-secondary">
      <span>First</span>
      <Divider orientation="vertical" />
      <span>Second</span>
    </div>
}`,..._.parameters?.docs?.source}}}})))()}export{u as a,y as i,p as n,f as o,_ as r,g as t};