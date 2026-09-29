import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../app/admin/students/search.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const { studentSearch, studentPage, studentsHref, contactEmail } = await import(
    "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
);

test("mobile formats resolve to the same search, with partial numbers supported", () => {
    for (const value of ["01012345678", "+201012345678", "201012345678", "(010) 1234-5678"]) {
        assert.deepEqual(studentSearch(value), { column: "phone", pattern: "%+201012345678%" });
    }
    assert.deepEqual(studentSearch("010"), { column: "phone", pattern: "%+2010%" });
    assert.deepEqual(studentSearch("45678"), { column: "phone", pattern: "%45678%" });
});

test("empty searches do not add a filter", () => {
    assert.equal(studentSearch("   "), null);
});

test("Arabic names and PostgREST punctuation remain single-column searches", () => {
    for (const name of ["أحمد محمد", "Ali,role.eq.admin)", 'O"Brien']) {
        assert.deepEqual(studentSearch(name), { column: "full_name", pattern: "%" + name + "%" });
    }
});

test("literal SQL wildcards cannot match every student", () => {
    assert.equal(studentSearch("%").pattern, "%\\%%");
    assert.equal(studentSearch("_").pattern, "%\\_%");
    assert.equal(studentSearch("\\").pattern, "%\\\\%");
});

test("pagination rejects malformed or overflowing page values", () => {
    for (const value of [undefined, "", "-1", "0", "2.5", "2junk", "Infinity", "999999999999999999999"]) {
        assert.equal(studentPage(value), 1);
    }
    assert.equal(studentPage("2"), 2);
});

test("back/pagination links preserve names without URL parameter injection", () => {
    const query = "Ali & page=99 # / أحمد";
    const url = new URL(studentsHref(query, 3), "http://localhost");
    assert.equal(url.pathname, "/admin/students");
    assert.equal(url.searchParams.get("q"), query);
    assert.equal(url.searchParams.get("page"), "3");
    assert.equal(studentsHref("", 1), "/admin/students");
});

test("hidden Auth email values are never displayed as contact addresses", () => {
    assert.equal(contactEmail(" phone_201012345678@DEV.TECHLOOM.LOCAL "), null);
    assert.equal(contactEmail(null), null);
    assert.equal(contactEmail("  "), null);
    assert.equal(contactEmail(" student@example.com "), "student@example.com");
});

test("student selection survives searches, pagination, and encoded bookmark URLs", () => {
    const selected = "00000000-0000-0000-0000-000000000001";
    for (const page of [1, 2]) {
        const url = new URL(studentsHref("Ali & page=99", page, selected), "http://localhost");
        assert.equal(url.searchParams.get("student"), selected);
        assert.equal(url.searchParams.get("q"), "Ali & page=99");
        assert.equal(url.searchParams.get("page"), page === 1 ? null : String(page));
        assert.equal(url.pathname, "/admin/students");
    }
    const injected = new URL(studentsHref("", 1, "bad&role=admin"), "http://localhost");
    assert.equal(injected.searchParams.get("student"), "bad&role=admin");
    assert.equal(injected.searchParams.has("role"), false);
});

test("clear search and clear selection are independent", () => {
    const selected = "00000000-0000-0000-0000-000000000001";
    const clearSearch = new URL(studentsHref("", 1, selected), "http://localhost");
    assert.equal(clearSearch.searchParams.has("q"), false);
    assert.equal(clearSearch.searchParams.get("student"), selected);
    const clearSelection = new URL(studentsHref("Ali", 2), "http://localhost");
    assert.equal(clearSelection.searchParams.has("student"), false);
    assert.equal(clearSelection.searchParams.get("q"), "Ali");
    assert.equal(clearSelection.searchParams.get("page"), "2");
});
