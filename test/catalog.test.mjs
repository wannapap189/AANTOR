import test from 'node:test';
import assert from 'node:assert/strict';
import { books, brands, categories, publishers } from '../dist/data.js';
import { filterBooks, normalizeLibrary } from '../dist/catalog.js';

test('catalog preserves eight confirmed brands and sample-only inventory',()=>{
  assert.equal(brands.length,8);
  assert.equal(categories.length,6);
  assert.equal(new Set(books.map(book=>book.id)).size,books.length);
  assert.equal(brands.filter(brand=>brand.id==='mujeen').length,1);
  assert.ok(brands.some(brand=>brand.name==='MANTRALO'));
  assert.ok(!brands.some(brand=>/USBTHAILAND|Chakra/i.test(brand.name)));
  for(const book of books){
    assert.ok(publishers.some(brand=>brand.id===book.brand));
    assert.ok(categories.some(category=>category.id===book.category));
    assert.equal(book.sample,true);
    assert.equal(book.price,null);
  }
});
test('combined filters do not leak content from other brands or paid products',()=>{
  const result=filterBooks(books,brands,{brand:'smartgift',access:'free',format:'catalog',category:'business'});
  assert.equal(result.length,1);
  assert.equal(result[0].format,'catalog');
  assert.equal(filterBooks(books,brands,{brand:'mavo',format:'course'}).length,0);
});
test('search matches brand names, Thai topics and empty results',()=>{
  assert.ok(filterBooks(books,brands,{q:'ETOHcols'}).every(book=>book.brand==='etohcols'));
  assert.ok(filterBooks(books,brands,{q:'ETOHcols'}).length>0);
  assert.ok(filterBooks(books,brands,{q:'โทนเนอร์'}).length>0);
  assert.equal(filterBooks(books,brands,{q:'no-such-title-83479'}).length,0);
});
test('course remains separate from the book catalog',()=>{
  const courses=filterBooks(books,brands,{format:'course'});
  assert.equal(courses.length,1);
  assert.equal(courses[0].brand,'mantralo');
  assert.equal(courses[0].lessons,12);
});
test('stored library rejects stale IDs, duplicates and malformed entries',()=>{
  const id=books[0].id;
  assert.deepEqual(normalizeLibrary({saved:[id,id,'removed',null,4],opened:'wrong'},books),{saved:[id],opened:[]});
  assert.deepEqual(normalizeLibrary(null,books),{saved:[],opened:[]});
});
