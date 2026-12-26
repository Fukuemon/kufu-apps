import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{f as n}from"./iframe-ePhOY3I5.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./FormFieldContext-Bj9OviDE.js";import{n as o,t as s}from"./Tag-Bffeb3Jl.js";import{n as c,t as l}from"./TextInput-BZ8GsQaz.js";import{n as u,t as d}from"./Select-hXJZK5v7.js";import{n as f,t as p}from"./Textarea-DA962XfU.js";var m,h,g,_,v;function y(){return(y=e((()=>{m=`_root_1nrrr_3`,h=`_label_1nrrr_8`,g=`_description_1nrrr_19`,_=`_error_1nrrr_25`,v={root:m,label:h,description:g,error:_}})))()}function b({label:e,htmlFor:t,description:n,error:r,required:i=!1,optional:o=!1,children:c,...l}){let u=(0,x.useId)(),d=t??u,f=n?`${d}-description`:void 0,p=r?`${d}-error`:void 0,m=[f,p].filter(Boolean).join(` `)||void 0;return(0,S.jsx)(a.Provider,{value:{controlId:d,describedBy:m,invalid:!!r,required:i},children:(0,S.jsxs)(`div`,{"data-slot":`form-field`,className:v.root,...l,children:[(0,S.jsxs)(`label`,{"data-slot":`label`,htmlFor:d,className:v.label,children:[e,i?(0,S.jsx)(s,{size:`sm`,tone:`required`,children:`必須`}):o?(0,S.jsx)(s,{size:`sm`,tone:`optional`,children:`任意`}):null]}),c,n?(0,S.jsx)(`p`,{id:f,className:v.description,children:n}):null,r?(0,S.jsx)(`p`,{id:p,className:v.error,children:r}):null]})})}var x,S;function C(){return(C=e((()=>{x=n(),i(),o(),y(),S=r(),b.__docgenInfo={description:"入力欄に、見出し、補足の文、誤りの文、必須と任意の印を添える枠。\n欄（`TextInput`、`Select`、`Textarea`）は `children` に渡す。属性は React の context で渡すので、欄は同じ React の木の中に置く。",methods:[],displayName:`FormField`,props:{label:{required:!0,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:``},htmlFor:{required:!1,tsType:{name:`string`},description:"見出しを結び付ける欄の `id`。省略すると、`FormField` が決めた `id` を欄に付ける。"},description:{required:!1,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:"欄の下に出す補足の文。`aria-describedby` で欄に結び付ける。"},error:{required:!1,tsType:{name:`ReactReactNode`,raw:`React.ReactNode`},description:"欄の下に出す誤りの文。あるとき、欄に `aria-invalid` を付け、`aria-describedby` で結び付ける。"},required:{required:!1,tsType:{name:`boolean`},description:"必須の欄にする。見出しの横に「必須」の印を出し、欄に `required` を付ける。",defaultValue:{value:`false`,computed:!1}},optional:{required:!1,tsType:{name:`boolean`},description:"任意の欄にする。見出しの横に「任意」の印を出す。`required` と同時に渡したときは、`required` を使う。",defaultValue:{value:`false`,computed:!1}}}}})))()}var w=t({Default:()=>A,Disabled:()=>M,Error:()=>j,ErrorWithDescription:()=>N,InputDefault:()=>z,InputError:()=>B,LongLabel:()=>I,Optional:()=>F,Required:()=>P,SelectDefault:()=>V,SelectDisabled:()=>H,SelectRequiredError:()=>L,TextareaDefault:()=>U,TextareaError:()=>W,TextareaRequiredError:()=>R,__namedExportsOrder:()=>G,default:()=>O}),T,E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{C(),c(),u(),f(),T=r(),{expect:E,within:D}=__STORYBOOK_MODULE_TEST__,O={title:`コンポーネント/Base/FormField`,component:b,args:{label:`Field label`,children:(0,T.jsx)(l,{placeholder:`Input value`})},decorators:[e=>(0,T.jsx)(`div`,{className:`max-w-md`,children:(0,T.jsx)(e,{})})]},k=e=>(0,T.jsx)(`div`,{className:`pb-4`,children:(0,T.jsx)(e,{})}),A={render:()=>(0,T.jsx)(b,{label:`Field label`,htmlFor:`field-default`,description:`Short help text for the input.`,children:(0,T.jsx)(l,{id:`field-default`,placeholder:`Input value`})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`textbox`,{name:`Field label`});await E(t).toHaveAccessibleDescription(`Short help text for the input.`),await E(t).toBeValid(),await E(t).not.toBeRequired()}},j={render:()=>(0,T.jsx)(b,{label:`Field label`,htmlFor:`field-error`,error:`Enter a valid value.`,children:(0,T.jsx)(l,{id:`field-error`,defaultValue:`Invalid value`})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`textbox`,{name:`Field label`});await E(t).toBeInvalid(),await E(t).toHaveAccessibleDescription(`Enter a valid value.`)}},M={render:()=>(0,T.jsx)(b,{label:`Field label`,htmlFor:`field-disabled`,children:(0,T.jsx)(l,{id:`field-disabled`,disabled:!0,placeholder:`Disabled input`})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`textbox`,{name:`Field label`});await E(t).not.toHaveAttribute(`aria-describedby`),await E(t).not.toHaveAttribute(`aria-invalid`)}},N={decorators:[k],render:()=>(0,T.jsx)(b,{label:`Field label`,description:`Short help text for the input.`,error:`Enter a valid value.`,children:(0,T.jsx)(l,{defaultValue:`Invalid value`})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`textbox`,{name:`Field label`});await E(t).toBeInvalid(),await E(t).toHaveAccessibleDescription(`Short help text for the input. Enter a valid value.`)}},P={decorators:[k],render:()=>(0,T.jsx)(b,{label:`Field label`,description:`Short help text for the input.`,required:!0,children:(0,T.jsx)(l,{placeholder:`Input value`})}),play:async({canvasElement:e})=>{let t=D(e);await E(t.getByText(`必須`)).toBeVisible();let n=t.getByRole(`textbox`,{name:/Field label/});await E(n).toBeRequired(),await E(n).toHaveAccessibleName(/必須/)}},F={decorators:[k],render:()=>(0,T.jsx)(b,{label:`Field label`,optional:!0,children:(0,T.jsx)(l,{placeholder:`Input value`})}),play:async({canvasElement:e})=>{let t=D(e);await E(t.getByText(`任意`)).toBeVisible(),await E(t.getByRole(`textbox`,{name:/Field label/})).not.toBeRequired()}},I={decorators:[k],render:()=>(0,T.jsx)(b,{label:`ラベルが長文になった場合の折り返しを確認するための項目名 (必須・全角 40 文字程度)`,children:(0,T.jsx)(l,{placeholder:`Input value`})})},L={decorators:[k],render:()=>(0,T.jsx)(b,{label:`Field label`,description:`Choose one option.`,error:`Select an option.`,required:!0,children:(0,T.jsxs)(d,{defaultValue:``,children:[(0,T.jsx)(`option`,{value:``,children:`Select an option`}),(0,T.jsx)(`option`,{value:`option-a`,children:`Option A`})]})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`combobox`,{name:/Field label/});await E(t).toBeRequired(),await E(t).toBeInvalid(),await E(t).toHaveAccessibleDescription(`Choose one option. Select an option.`)}},R={decorators:[k],render:()=>(0,T.jsx)(b,{label:`Field label`,description:`Describe the request.`,error:`Enter at least 10 characters.`,required:!0,children:(0,T.jsx)(p,{defaultValue:`Short`})}),play:async({canvasElement:e})=>{let t=D(e).getByRole(`textbox`,{name:/Field label/});await E(t).toBeRequired(),await E(t).toBeInvalid(),await E(t).toHaveAccessibleDescription(`Describe the request. Enter at least 10 characters.`)}},z={render:()=>(0,T.jsx)(l,{placeholder:`Input value`})},B={render:()=>(0,T.jsx)(l,{"aria-invalid":`true`,"aria-label":`Field label`,defaultValue:`Invalid value`})},V={render:()=>(0,T.jsxs)(d,{defaultValue:`option-a`,"aria-label":`Field label`,children:[(0,T.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,T.jsx)(`option`,{value:`option-b`,children:`Option B`}),(0,T.jsx)(`option`,{value:`option-c`,children:`Option C`})]})},H={render:()=>(0,T.jsxs)(d,{defaultValue:`option-a`,disabled:!0,"aria-label":`Field label`,children:[(0,T.jsx)(`option`,{value:`option-a`,children:`Option A`}),(0,T.jsx)(`option`,{value:`option-b`,children:`Option B`})]})},U={render:()=>(0,T.jsx)(p,{placeholder:`Textarea value`})},W={render:()=>(0,T.jsx)(p,{"aria-invalid":`true`,"aria-label":`Field label`,defaultValue:`Invalid value`})},G=[`Default`,`Error`,`Disabled`,`ErrorWithDescription`,`Required`,`Optional`,`LongLabel`,`SelectRequiredError`,`TextareaRequiredError`,`InputDefault`,`InputError`,`SelectDefault`,`SelectDisabled`,`TextareaDefault`,`TextareaError`],A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  /** 補足文付きの標準入力欄を描画する。 */
  render: () => <FormField label="Field label" htmlFor="field-default" description="Short help text for the input.">
      <TextInput id="field-default" placeholder="Input value" />
    </FormField>,
  /** 補足だけがあるとき、欄の説明が補足の文になり、誤りと必須の状態が付かないことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label"
    });
    await expect(input).toHaveAccessibleDescription("Short help text for the input.");
    await expect(input).toBeValid();
    await expect(input).not.toBeRequired();
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  /** エラー文言付きの入力欄を描画する。 */
  render: () => <FormField label="Field label" htmlFor="field-error" error="Enter a valid value.">
      <TextInput id="field-error" defaultValue="Invalid value" />
    </FormField>,
  /** 誤りだけがあるとき、欄に \`aria-invalid\` が付き、欄の説明が誤りの文になることを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label"
    });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Enter a valid value.");
  }
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  /** 無効化した入力欄を補足・エラーなしで描画する。 */
  render: () => <FormField label="Field label" htmlFor="field-disabled">
      <TextInput id="field-disabled" disabled placeholder="Disabled input" />
    </FormField>,
  /** 補足も誤りも無いとき、\`aria-describedby\` と \`aria-invalid\` を出さないことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label"
    });
    await expect(input).not.toHaveAttribute("aria-describedby");
    await expect(input).not.toHaveAttribute("aria-invalid");
  }
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** \`htmlFor\` を省略し、補足と誤りの両方を持つ入力欄を描画する。 */
  render: () => <FormField label="Field label" description="Short help text for the input." error="Enter a valid value.">
      <TextInput defaultValue="Invalid value" />
    </FormField>,
  /** 補足と誤りの両方があるとき、\`htmlFor\` なしでも補足に続けて誤りの文が説明として結ばれることを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label"
    });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Short help text for the input. Enter a valid value.");
  }
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** 必須指定と補足文付きの入力欄を描画する。 */
  render: () => <FormField label="Field label" description="Short help text for the input." required>
      <TextInput placeholder="Input value" />
    </FormField>,
  /** 必須バッジが表示され、入力欄に \`required\` と「必須」を含むアクセシブル名が付くことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("必須")).toBeVisible();
    const input = canvas.getByRole("textbox", {
      name: /Field label/
    });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleName(/必須/);
  }
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** 任意指定の入力欄を描画する。 */
  render: () => <FormField label="Field label" optional>
      <TextInput placeholder="Input value" />
    </FormField>,
  /** 「任意」バッジが表示され、入力欄が必須にならないことを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("任意")).toBeVisible();
    await expect(canvas.getByRole("textbox", {
      name: /Field label/
    })).not.toBeRequired();
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** 全角 40 文字程度の長いラベルの折り返し確認用に描画する。 */
  render: () => <FormField label="ラベルが長文になった場合の折り返しを確認するための項目名 (必須・全角 40 文字程度)">
      <TextInput placeholder="Input value" />
    </FormField>
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** 必須・補足・エラー付きの Select 欄を描画する。 */
  render: () => <FormField label="Field label" description="Choose one option." error="Select an option." required>
      <Select defaultValue="">
        <option value="">Select an option</option>
        <option value="option-a">Option A</option>
      </Select>
    </FormField>,
  /** Select に \`required\`・\`aria-invalid\`・補足と誤りの結合説明が渡ることを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const select = within(canvasElement).getByRole("combobox", {
      name: /Field label/
    });
    await expect(select).toBeRequired();
    await expect(select).toBeInvalid();
    await expect(select).toHaveAccessibleDescription("Choose one option. Select an option.");
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  decorators: [withBottomSpace],
  /** 必須・補足・エラー付きの Textarea 欄を描画する。 */
  render: () => <FormField label="Field label" description="Describe the request." error="Enter at least 10 characters." required>
      <Textarea defaultValue="Short" />
    </FormField>,
  /** Textarea に \`required\`・\`aria-invalid\`・補足と誤りの結合説明が渡ることを検証する。 */
  play: async ({
    canvasElement
  }) => {
    const textarea = within(canvasElement).getByRole("textbox", {
      name: /Field label/
    });
    await expect(textarea).toBeRequired();
    await expect(textarea).toBeInvalid();
    await expect(textarea).toHaveAccessibleDescription("Describe the request. Enter at least 10 characters.");
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 TextInput（既定状態）を描画する。 */
  render: () => <TextInput placeholder="Input value" />
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 TextInput（\`aria-invalid="true"\`）を描画する。 */
  render: () => <TextInput aria-invalid="true" aria-label="Field label" defaultValue="Invalid value" />
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 Select（既定状態）を描画する。 */
  render: () => <Select defaultValue="option-a" aria-label="Field label">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
      <option value="option-c">Option C</option>
    </Select>
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 Select（無効状態）を描画する。 */
  render: () => <Select defaultValue="option-a" disabled aria-label="Field label">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 Textarea（既定状態）を描画する。 */
  render: () => <Textarea placeholder="Textarea value" />
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  /** FormField なしの単体 Textarea（\`aria-invalid="true"\`）を描画する。 */
  render: () => <Textarea aria-invalid="true" aria-label="Field label" defaultValue="Invalid value" />
}`,...W.parameters?.docs?.source}}}})))()}export{K as _,w as a,I as c,V as d,H as f,R as g,W as h,N as i,F as l,U as m,M as n,z as o,L as p,j as r,B as s,A as t,P as u,b as v,C as y};