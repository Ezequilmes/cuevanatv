async function testGlobal2() {
  const url = "https://streamtp-golden1.click/global2.php?stream=disney3";
  try {
    const res = await fetch(url, { method: 'HEAD' });
    console.log(`URL: ${url} -> Status: ${res.status}`);
  } catch (e) {
    console.error(`Error: ${e.message}`);
  }
}
testGlobal2();
