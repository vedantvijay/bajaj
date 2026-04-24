import { NextResponse } from "next/server";
import { parseEntries } from "@/lib/parser";
import { buildHierarchies } from "@/lib/graph";
import { USER_ID, EMAIL_ID, COLLEGE_ROLL_NUMBER } from "@/lib/constants";


export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}


export async function POST(request) {
  try {
    const body = await request.json();

    if (!body || !Array.isArray(body.data)) {
      return NextResponse.json(
        { error: "Invalid request body. Expected { data: string[] }" },
        {
          status: 400,
          headers: { "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    const { data } = body;

    const { validEdges, invalidEntries, duplicateEdges } = parseEntries(data);

    const { hierarchies, summary } = buildHierarchies(validEdges);

    const response = {
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL_NUMBER,
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error) {
    console.error("Error processing /bfhl request:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    );
  }
}
