module.exports = { fixJSONString };

function fixJSONString(input = '') {
  if (typeof input !== 'string') {
    return input;
  }

  let data;
  let error;
  try {
    data = JSON.parse(input);
  } catch (e) {
    error = e;

    // try common error fix
    try {
      const fixedString = input
        .replace(/\r?\n|\r/g, '')
        .replace(/\s\s+/g, ' ') // extra white space
        .replace(/,(\s+)?}/g, '}') // ,}
        .replace(/,(\s+)?\]/g, ']') // ,]
        .replace(/\](\s+)?"/g, '],"') // ]"
        .replace(/}(\s+)?"/g, '},"'); // }"

      data = JSON.parse(fixedString);
    } catch (e) {
      data = {};
    }
  }

  return { data, error };
}
