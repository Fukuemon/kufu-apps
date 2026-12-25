import{n as e}from"./rolldown-runtime-sJBDdmOt.js";var t;function n(){return(n=e((()=>{t=()=>{throw Error(`Astro components are rendered server-side by Storybook.`)},t.isAstroComponentFactory=!0,t.moduleId=`/home/runner/work/kufu-apps/kufu-apps/apps/corporate-site/src/components/common/ContactBand.astro`})))()}var r;function i(){return(i=e((()=>{r=`docs/design/features/corporate-site/reference/company-profile.md`})))()}var a,o,s,c;function l(){return(l=e((()=>{i(),a=`079-492-6465`,o=`079-492-6429`,s=`fukuura@mist.ocn.ne.jp`,c={sourceReferences:[r],tel:a,telHref:`tel:${a.replaceAll(`-`,``)}`,fax:o,email:s,emailHref:`mailto:${s}`,telFax:`TEL ${a} ／ FAX ${o}`,hours:`受付時間 / 平日 9:00-18:00`}})))()}var u;function d(){return(d=e((()=>{l(),u={breadcrumb:{home:`トップ`,current:`お問い合わせ`},title:`お問い合わせ・お見積り`,lead:`製品のお見積り、加工のご相談、掲載のないメーカー・製品のお取り寄せまで。お電話・FAX・メール・フォームよりお気軽にご連絡ください。`,infoLabels:{tel:`Tel`,fax:`Fax`,email:`E-mail`,address:`所在地`},notice:{hours:c.hours,estimate:`お見積りはお電話・FAX・メールでも承ります。図面がある場合はメール添付いただくとスムーズです。`}},c.hours})))()}var f;function p(){return(p=e((()=>{f={title:`掲載のないメーカー・型番も確認します。`,lead:`メーカー名、型番、数量、希望納期が分かる場合は、問い合わせ時にご記入ください。代替品や別作加工の可否も含めて確認します。`}})))()}var m,h,g,_;function v(){return(v=e((()=>{n(),d(),p(),m={title:`Common/ContactBand`,component:t},h={args:{title:u.title,lead:u.lead,"data-testid":`site-home-band`}},g={args:{title:f.title,lead:f.lead,"data-testid":`product-list-band`}},_=[`Home`,`Products`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    title: contactPageContent.title,
    lead: contactPageContent.lead,
    "data-testid": "site-home-band"
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    title: productsContactBandContent.title,
    lead: productsContactBandContent.lead,
    "data-testid": "product-list-band"
  }
}`,...g.parameters?.docs?.source}}}})))()}v();export{h as Home,g as Products,_ as __namedExportsOrder,m as default};