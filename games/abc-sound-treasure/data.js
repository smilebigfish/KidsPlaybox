// data.js
const items = [
['Apple','蘋果','FCE4E4','E76D56'], ['Ball','球','FFF4D6','DD942C'], ['Cat','貓咪','E4F5E9','46A68D'], ['Dog','小狗','E3F0FC','549BC8'],
['Egg','蛋','F6EBF9','B179B7'], ['Fish','小魚','E0F4F5','469EA7'], ['Grapes','葡萄','EFE6FA','9669BC'], ['Hat','帽子','FFF0DC','D58747'],
['Igloo','冰屋','E4F2FC','498FBF'], ['Jam','果醬','FCE6EC','D9607B'], ['Kite','風箏','E3F5EE','409F83'], ['Lion','獅子','FFF2CC','D88A2D'],
['Milk','牛奶','E8F1FA','528AB8'], ['Nut','堅果','F2E8DC','AC7549'], ['Owl','貓頭鷹','EFEAE0','A47B58'], ['Pig','小豬','FCE6EF','DC718E'],
['Queen','皇后','F2E6FA','A171B8'], ['Robot','機器人','E3EFFA','528CBA'], ['Sun','太陽','FFF6CC','DA9128'], ['Train','火車','E4F5E6','55A26F'],
['Umbrella','雨傘','E5EFFC','5C90BF'], ['Van','廂型車','F7E8E1','CD7652'], ['Whale','鯨魚','E0F0FA','498EB6'], ['Xylophone','木琴','F5E6F7','AF71B5'],
['Yo-yo','溜溜球','FFF3D6','DF8E31'], ['Zebra','斑馬','ECEFF1','657887']
].map(([word,zhLabel,bg,ink])=>{
 const letter=word[0];
 return {word,letter,zhLabel,pastelBg:'#'+bg,color:'#'+ink,phonicsPrompt:letter+'! Which one starts with '+letter+'?',phrase:letter+' is for '+word+'!'};
});
