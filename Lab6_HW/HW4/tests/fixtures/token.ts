// Deliberately unsigned, synthetic token. ONLY the injected local test verifier accepts it.
export const fixtureToken = `${Buffer.from(JSON.stringify({ alg: 'none' })).toString('base64url')}.${Buffer.from(JSON.stringify({ sub: 'fixture-user', user_id: 'fixture-user', iat: 1, exp: 4102444800, auth_time: 1 })).toString('base64url')}.synthetic`
