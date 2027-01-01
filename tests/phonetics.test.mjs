import test from 'node:test';
import assert from 'node:assert/strict';
import { toKK, toUS, sym, wrap, show, inText, sysOf, settingsFor, hasSound } from '../js/lib/phonetics.js';

test('美式国际音标换成 KK', () => {
  const same = { siː: 'si', deɪ: 'de', bed: 'bɛd', ɡoʊ: 'ɡo', fuːd: 'fud', hɑːt: 'hɑt', bɝːd: 'bɝd', wɜːrk: 'wɝk', ˈwɜrid: 'ˈwɝid', bɔɪ: 'bɔɪ', haʊs: 'haʊs', taɪm: 'taɪm', kɑːr: 'kɑr', pɑrk: 'pɑrk', tʃer: 'tʃɛr', ɪr: 'ɪr', bʊk: 'bʊk', sɪt: 'sɪt', kʌp: 'kʌp' };
  for (const [us, kk] of Object.entries(same)) assert.equal(toKK(us), kk);
});
test('KK：词尾的 er 写成 ɚ，后面还有元音时保留 ər', () => {
  assert.equal(toKK('ˈtiːtʃər'), 'ˈtitʃɚ');
  assert.equal(toKK('ˈʃʊɡɚ'), 'ˈʃʊɡɚ');
  assert.equal(toKK('ˌɪntərˈækt'), 'ˌɪntɚˈækt');
  assert.equal(toKK('ˈkæmərə'), 'ˈkæmərə');
  assert.equal(toKK('ˈpleɪər'), 'ˈpleɚ');
});
test('KK：去掉分音节的点和闪音记号', () => {
  assert.equal(toKK('ˈnoʊ.t\u032Cɪs'), 'ˈnotɪs');
});
test('单个英式音换成美式和 KK', () => {
  assert.equal(toUS('əʊ'), 'oʊ');
  assert.equal(sym('kk', 'ɒ'), 'ɑ');
  assert.equal(sym('kk', 'e'), 'ɛ');
  assert.equal(sym('kk', 'eɪ'), 'e');
  assert.equal(sym('kk', 'ɪə'), 'ɪr');
  assert.equal(sym('kk', 'ɑː', 'ɑːr'), 'ɑr');
  assert.equal(sym('uk', 'ɑː', 'ɑːr'), 'ɑː');
});
test('括号：国际音标用斜线，KK 用方括号；一词两读也不乱', () => {
  assert.equal(show('uk', 'ɡəʊ', 'ɡoʊ'), '/ɡəʊ/');
  assert.equal(show('kk', 'ɡəʊ', 'ɡoʊ'), '[ɡo]');
  assert.equal(show('kk', 'juːz/, /juːs', 'juːz/, /juːs'), '[juz], [jus]');
  assert.equal(wrap('uk', 'maʊθ/ (n.); /maʊð/ (v.)'), '/maʊθ/ (n.); /maʊð/ (v.)');
});
test('课文里的音标跟着设置走，注明英式美式的不乱改', () => {
  assert.equal(inText('uk', 'o_e 读 /əʊ/：home'), 'o_e 读 /əʊ/：home');
  assert.equal(inText('us', 'o_e 读 /əʊ/：home'), 'o_e 读 /oʊ/：home');
  assert.equal(inText('kk', 'A 读 /eɪ/；E 读 /iː/'), 'A 读 [e]；E 读 [i]');
  assert.equal(inText('kk', 'ar /ɑː~ɑːr/：car'), 'ar [ɑr]：car');
  assert.equal(inText('uk', 'ar /ɑː~ɑːr/：car'), 'ar /ɑː/：car');
  assert.equal(inText('kk', '（英式 /kɑːnt/，美式 /kænt/）'), '（英式 /kɑːnt/，美式 [kænt]）');
  assert.equal(inText('us', '英式读 /ɒ/；美式读 /ɑː/'), '英式读 /ɒ/；美式读 /ɑː/');
  assert.equal(inText('kk', 'was / were 和 am / is'), 'was / were 和 am / is');
  assert.equal(inText('kk', 'T/F/NG 题里'), 'T/F/NG 题里');
  assert.equal(inText('kk', '/t/'), '[t]');
});
test('设置：KK 一定配美式发音', () => {
  for (const s of ['uk', 'us', 'kk']) assert.equal(sysOf(settingsFor(s)), s);
  assert.equal(sysOf({ accent: 'uk', phon: 'kk' }), 'uk');
  assert.equal(sysOf({ accent: 'us' }), 'us');
});
test('核对词里有没有某个音：e 不会和 eɪ 混', () => {
  assert.ok(hasSound('bed', 'e'));
  assert.ok(!hasSound('deɪ', 'e'));
  assert.ok(hasSound('bɒks', 'ks'));
  assert.ok(!hasSound('ˈsteɪʃən', 's ʃ'));
});
