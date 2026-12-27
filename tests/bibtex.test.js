const assert = require('node:assert/strict');
const fs = require('node:fs');
const B = require('../assets/js/bibtex.js');
const {entries,errors}=B.parseBibTeX(fs.readFileSync('assets/bib/publications.bib','utf8'));
assert.equal(errors.length,0);
assert.ok(entries.length>0);
assert.equal(new Set(entries.map(e=>e.key)).size,entries.length);
for(const e of entries){
  assert.ok(e.fields.title && e.fields.author && e.fields.year);
  assert.ok(B.authors(e.fields.author).includes('Nono Heryana'));
}
assert.equal(B.sort(entries).length, entries.length);
const custom=B.parseBibTeX('@string{j="My Journal"}\n@article{one,title={A {Nested} Title},journal=j # " X",year=2020,author={Doe, Jane and Heryana, Nono},url={javascript:alert(1)}}');
assert.deepEqual(custom.errors,[]);
assert.equal(B.title(custom.entries[0]),'A Nested Title');
assert.equal(B.venue(custom.entries[0]),'My Journal X');
assert.equal(B.link(custom.entries[0]),'');
assert.equal(B.authors(custom.entries[0].fields.author),'Jane Doe, Nono Heryana');
assert.ok(B.parseBibTeX('@article{bad,title={not closed').errors.length);
assert.ok(B.matches(custom.entries[0], 'nested'));
console.log('PASS: '+entries.length+' bibliography records, uniqueness, search, macro expansion, nesting and URL validation.');
