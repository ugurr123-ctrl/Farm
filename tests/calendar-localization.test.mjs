import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LANGUAGE_OPTIONS} from '../src/utils/i18n';
import {formatGregorianCalendarDate,parseLocalDateIso,getLocalDateIso} from '../src/utils/localDate';

test('calendar month and date labels match the Gregorian grid in all eight locales',()=>{
  assert.equal(LANGUAGE_OPTIONS.length,8);
  for(const {locale,code} of LANGUAGE_OPTIONS)for(const year of [2026,2027,2028])for(let month=0;month<12;month++){
    const d=new Date(year,month,1,12);
    const opts={month:'long',year:'numeric'};
    const expected=new Intl.DateTimeFormat(locale,{...opts,calendar:'gregory'}).format(d);
    assert.equal(formatGregorianCalendarDate(d,locale,opts),expected,code);
    if(code!=='ar')assert.equal(expected,d.toLocaleDateString(locale,opts),code);
    const iso=getLocalDateIso(d);
    const dayOpts={weekday:'long',month:'long',day:'numeric'};
    assert.equal(formatGregorianCalendarDate(parseLocalDateIso(iso),locale,dayOpts),new Intl.DateTimeFormat(locale,{...dayOpts,calendar:'gregory'}).format(d),code);
    const numeric=formatGregorianCalendarDate(d,locale,{year:'numeric',month:'numeric',day:'numeric',numberingSystem:'latn'});
    assert.match(numeric,new RegExp(String(year)),code);
  }
  const d=new Date(2026,11,23,12);
  assert.notEqual(formatGregorianCalendarDate(d,'ar-SA',{month:'long',year:'numeric'}),new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{month:'long',year:'numeric'}).format(d));
  const component=readFileSync(new URL('../src/components/CalendarView.tsx',import.meta.url),'utf8');
  assert.match(component,/formatGregorianCalendarDate\(new Date\(viewYear, viewMonth, 1\), strings.locale/);
  assert.match(component,/formatGregorianCalendarDate\(parseLocalDateIso\(iso\), locale/);
});
