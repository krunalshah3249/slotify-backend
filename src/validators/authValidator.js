const { trim, validEmail, pass, fail } = require('./helpers');

function validateLogin(body) {
  const email = trim(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email) {
    return fail('Email required');
  }
  if (!validEmail(email)) {
    return fail('Invalid email');
  }
  if (!password) {
    return fail('Password required');
  }
  return pass({ email, password });
}

module.exports = { validateLogin };
