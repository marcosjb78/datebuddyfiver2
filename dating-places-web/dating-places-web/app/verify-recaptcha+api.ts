// API Route for server-side reCAPTCHA verification
// This keeps the secret key secure on the server

export async function POST(request: Request) {
  try {
    console.log('reCAPTCHA verification request received');
    
    const body = await request.json();
    const { token } = body;

    if (!token) {
      console.error('No reCAPTCHA token provided');
      return Response.json(
        { success: false, error: 'No reCAPTCHA token provided' },
        { 
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }
      );
    }

    // Use the production secret key
    const secretKey = '6Le233IrAAAAAF6tJfGzKW6Z132jkA_6JjYPyTgz';
    
    if (!secretKey) {
      console.error('reCAPTCHA secret key not configured');
      return Response.json(
        { success: false, error: 'reCAPTCHA not configured' },
        { 
          status: 500,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }
      );
    }

    console.log('Verifying reCAPTCHA token with Google...');

    // Verify token with Google
    const verifyResponse = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    if (!verifyResponse.ok) {
      console.error('Google reCAPTCHA API error:', verifyResponse.status, verifyResponse.statusText);
      throw new Error(`Google API error: ${verifyResponse.status}`);
    }

    const verifyData = await verifyResponse.json();
    console.log('Google reCAPTCHA response:', verifyData);

    if (verifyData.success) {
      console.log('reCAPTCHA verification successful');
      return Response.json(
        { success: true },
        {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }
      );
    } else {
      console.error('reCAPTCHA verification failed:', verifyData['error-codes']);
      return Response.json(
        { 
          success: false, 
          error: 'reCAPTCHA verification failed. Please try again.',
          errorCodes: verifyData['error-codes']
        },
        { 
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }
      );
    }
  } catch (error) {
    console.error('reCAPTCHA verification error:', error);
    return Response.json(
      { 
        success: false, 
        error: 'Failed to verify reCAPTCHA. Please try again.' 
      },
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      }
    );
  }
}

export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
  });
}