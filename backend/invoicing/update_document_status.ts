import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { DocumentStatus } from "./types";

export interface UpdateDocumentStatusRequest {
  id: number;
  status: DocumentStatus;
}

export interface UpdateDocumentStatusResponse {
  success: boolean;
}

// Updates the status of a document.
export const updateDocumentStatus = api<UpdateDocumentStatusRequest, UpdateDocumentStatusResponse>(
  { expose: true, method: "PATCH", path: "/documents/:id/status" },
  async (req) => {
    const result = await invoicingDB.queryRow`
      UPDATE documents 
      SET status = ${req.status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${req.id}
      RETURNING id
    `;

    if (!result) {
      throw APIError.notFound("Document not found");
    }

    return { success: true };
  }
);
