import {
  createServerClient,
} from "@supabase/ssr";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

import {
  hasEnvVars,
} from "../utils";


export async function updateSession(
  request: NextRequest
) {

  let supabaseResponse =
    NextResponse.next({
      request,
    });


  /*
   * If environment variables are not set,
   * skip the Supabase session check.
   */

  if (!hasEnvVars) {
    return supabaseResponse;
  }


  /*
   * Create a new Supabase client
   * for every request.
   */

  const supabase =
    createServerClient(
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!,

      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,

      {
        cookies: {

          getAll() {
            return request.cookies.getAll();
          },


          setAll(
            cookiesToSet
          ) {

            cookiesToSet.forEach(
              ({
                name,
                value,
              }) =>
                request.cookies.set(
                  name,
                  value
                )
            );


            supabaseResponse =
              NextResponse.next({
                request,
              });


            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) =>
                supabaseResponse.cookies.set(
                  name,
                  value,
                  options
                )
            );

          },

        },
      }
    );


  /*
   * IMPORTANT:
   *
   * Do not put code between
   * createServerClient()
   * and getClaims().
   */

  const {
    data,
  } =
    await supabase.auth.getClaims();


  const user =
    data?.claims;


  const pathname =
    request.nextUrl.pathname;


  /*
   * Routes that do NOT require login.
   *
   * Forgot password must remain public
   * because the student is not signed in.
   */

  const isPublicAuthRoute =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth");

  const isPublicPasswordResetApi =
    pathname.startsWith(
      "/api/auth/akedly/"
    );


  /*
   * Redirect unauthenticated users
   * away from protected pages.
   */

  if (
    !user &&
    !isPublicAuthRoute &&
    !isPublicPasswordResetApi
  ) {

    const url =
      request.nextUrl.clone();


    url.pathname =
      "/auth/login";


    return NextResponse.redirect(
      url
    );

  }


  /*
   * IMPORTANT:
   *
   * Return the existing response because
   * it may contain refreshed Supabase
   * authentication cookies.
   */

  return supabaseResponse;
}