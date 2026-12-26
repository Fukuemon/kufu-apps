import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./clsx-DSXoiAHx.js";import{n as a,t as o}from"./story-frame.module-rA2NzRPi.js";var s,c;function l(){return(l=e((()=>{s=`_root_h45qk_3`,c={root:s,"row-default":`_row-default_h45qk_10`,"row-compact":`_row-compact_h45qk_16`,"term-default":`_term-default_h45qk_36`,"term-compact":`_term-compact_h45qk_41`,"value-default":`_value-default_h45qk_50`,"value-compact":`_value-compact_h45qk_54`}})))()}function u({term:e,children:t,layout:n=`default`,...r}){return(0,d.jsxs)(`div`,{"data-slot":`definition-row`,className:i(c.root,f[n]),...r,children:[(0,d.jsx)(`dt`,{className:p[n],children:e}),(0,d.jsx)(`dd`,{className:m[n],children:t})]})}var d,f,p,m;function h(){return(h=e((()=>{r(),l(),d=n(),f={default:c[`row-default`],compact:c[`row-compact`]},p={default:c[`term-default`],compact:c[`term-compact`]},m={default:c[`value-default`],compact:c[`value-compact`]},u.__docgenInfo={description:"説明リストの 1 行。`dl` の中に置き、見出しを `dt`、値を `dd` で出す。",methods:[],displayName:`DefinitionRow`,props:{term:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},layout:{required:!1,tsType:{name:`union`,raw:`"default" | "compact"`,elements:[{name:`literal`,value:`"default"`},{name:`literal`,value:`"compact"`}]},description:``,defaultValue:{value:`"default"`,computed:!1}}}}})))()}var g=t({Compact:()=>x,Default:()=>y,LongValue:()=>S,MultipleRows:()=>b,__namedExportsOrder:()=>C,default:()=>v}),_,v,y,b,x,S,C;function w(){return(w=e((()=>{h(),o(),_=n(),v={title:`コンポーネント/Base/DefinitionRow`,component:u,args:{term:`Label`,children:`Definition value`},decorators:[e=>(0,_.jsx)(`dl`,{className:a[`max-w-2xl`],children:(0,_.jsx)(e,{})})]},y={args:{}},b={render:()=>(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(u,{term:`Status`,children:`Ready`}),(0,_.jsx)(u,{term:`Owner`,children:`Shared UI`}),(0,_.jsx)(u,{term:`Updated`,children:`2026-06-20`})]})},x={render:()=>(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(u,{layout:`compact`,term:`Status`,children:`Ready`}),(0,_.jsx)(u,{layout:`compact`,term:`Owner`,children:`Shared UI`})]})},S={args:{term:`事業内容`,children:`産業機械部品の販売、精密機械加工、治具設計、省力化機器の提案など、値が長文になった場合の折り返しと行間を確認するための説明文をここに連ねている。`}},C=[`Default`,`MultipleRows`,`Compact`,`LongValue`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {}
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  /** 既定レイアウトで複数の定義行を縦に並べて描画する。 */
  render: () => <>
      <DefinitionRow term="Status">Ready</DefinitionRow>
      <DefinitionRow term="Owner">Shared UI</DefinitionRow>
      <DefinitionRow term="Updated">2026-06-20</DefinitionRow>
    </>
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  /** \`compact\` レイアウト（見出し幅 6.5rem）で複数の定義行を描画する。 */
  render: () => <>
      <DefinitionRow layout="compact" term="Status">
        Ready
      </DefinitionRow>
      <DefinitionRow layout="compact" term="Owner">
        Shared UI
      </DefinitionRow>
    </>
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    term: "事業内容",
    children: "産業機械部品の販売、精密機械加工、治具設計、省力化機器の提案など、値が長文になった場合の折り返しと行間を確認するための説明文をここに連ねている。"
  }
}`,...S.parameters?.docs?.source}}}})))()}export{b as a,h as c,S as i,y as n,w as o,g as r,u as s,x as t};