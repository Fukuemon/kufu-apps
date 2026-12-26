import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./clsx-DSXoiAHx.js";var a,o;function s(){return(s=e((()=>{a=`_root_h45qk_3`,o={root:a,"row-default":`_row-default_h45qk_10`,"row-compact":`_row-compact_h45qk_16`,"term-default":`_term-default_h45qk_36`,"term-compact":`_term-compact_h45qk_41`,"value-default":`_value-default_h45qk_50`,"value-compact":`_value-compact_h45qk_54`}})))()}function c({term:e,children:t,layout:n=`default`,...r}){return(0,l.jsxs)(`div`,{"data-slot":`definition-row`,className:i(o.root,u[n]),...r,children:[(0,l.jsx)(`dt`,{className:d[n],children:e}),(0,l.jsx)(`dd`,{className:f[n],children:t})]})}var l,u,d,f;function p(){return(p=e((()=>{r(),s(),l=n(),u={default:o[`row-default`],compact:o[`row-compact`]},d={default:o[`term-default`],compact:o[`term-compact`]},f={default:o[`value-default`],compact:o[`value-compact`]},c.__docgenInfo={description:"説明リストの 1 行。`dl` の中に置き、見出しを `dt`、値を `dd` で出す。",methods:[],displayName:`DefinitionRow`,props:{term:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},layout:{required:!1,tsType:{name:`union`,raw:`"default" | "compact"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"compact"`}]},description:``,defaultValue:{value:`"default"`,computed:!1}}}}})))()}var m=t({Compact:()=>y,Default:()=>_,LongValue:()=>b,MultipleRows:()=>v,__namedExportsOrder:()=>x,default:()=>g}),h,g,_,v,y,b,x;function S(){return(S=e((()=>{p(),h=n(),g={title:`コンポーネント/Base/DefinitionRow`,component:c,args:{term:`Label`,children:`Definition value`},decorators:[e=>(0,h.jsx)(`dl`,{className:`max-w-2xl`,children:(0,h.jsx)(e,{})})]},_={args:{}},v={render:()=>(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(c,{term:`Status`,children:`Ready`}),(0,h.jsx)(c,{term:`Owner`,children:`Shared UI`}),(0,h.jsx)(c,{term:`Updated`,children:`2026-06-20`})]})},y={render:()=>(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(c,{layout:`compact`,term:`Status`,children:`Ready`}),(0,h.jsx)(c,{layout:`compact`,term:`Owner`,children:`Shared UI`})]})},b={args:{term:`事業内容`,children:`産業機械部品の販売、精密機械加工、治具設計、省力化機器の提案など、値が長文になった場合の折り返しと行間を確認するための説明文をここに連ねている。`}},x=[`Default`,`MultipleRows`,`Compact`,`LongValue`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {}
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  /** 既定レイアウトで複数の定義行を縦に並べて描画する。 */
  render: () => <>
      <DefinitionRow term="Status">Ready</DefinitionRow>
      <DefinitionRow term="Owner">Shared UI</DefinitionRow>
      <DefinitionRow term="Updated">2026-06-20</DefinitionRow>
    </>
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  /** \`compact\` レイアウト（見出し幅 6.5rem）で複数の定義行を描画する。 */
  render: () => <>
      <DefinitionRow layout="compact" term="Status">
        Ready
      </DefinitionRow>
      <DefinitionRow layout="compact" term="Owner">
        Shared UI
      </DefinitionRow>
    </>
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    term: "事業内容",
    children: "産業機械部品の販売、精密機械加工、治具設計、省力化機器の提案など、値が長文になった場合の折り返しと行間を確認するための説明文をここに連ねている。"
  }
}`,...b.parameters?.docs?.source}}}})))()}export{v as a,p as c,b as i,_ as n,S as o,m as r,c as s,y as t};