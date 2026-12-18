import jwt from 'jsonwebtoken';

/**
 * Verify Bearer JWT token from Authorization header and attach user identity to req.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. Missing Bearer token.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Empty token.' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication is not configured.' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = { id: decoded.userId, email: decoded.email };
    req.userId = decoded.userId;
    return next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid authentication token.';
    return res.status(401).json({ message });
  }
}
