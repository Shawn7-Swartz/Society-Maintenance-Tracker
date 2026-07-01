# System Design

This write-up must stay under 800 words for final submission.

The Society Maintenance Tracker separates resident actions from admin workflows through role-based authentication. Residents create complaints with category, description, and optional photo evidence. Admins review all complaints, assign priority, update status, and post notices.

The complaint history model stores every status change in a separate `complaint_history` table. This keeps the current complaint row simple while preserving a complete audit trail containing the actor, previous status, new status, timestamp, and optional note.

Overdue detection is based on a configurable threshold in days. Complaints that are not resolved and are older than the threshold are treated as overdue and shown first in the admin view.

Photo handling uses an external upload provider such as Cloudinary. The backend receives the uploaded file, sends it to the provider, and stores only the resulting secure URL in the database.

Notifications are sent when complaint status changes and when an important notice is posted. Status-change emails go to the complaint owner. Important notice emails go to all resident users.
