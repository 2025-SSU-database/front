export interface InvitationSendRequest {
  email: string;
  workspaceId: string;
}

export interface InvitationSendResponse {
  inviteCode: string;
  message: string;
}

export interface InvitationVerifyResponse {
  email: string;
  workspaceId: string;
  workspaceName: string;
  inviterId: number;
  inviterName: string;
  userExists: boolean; // 해당 이메일로 가입된 사용자가 있는지 여부
  isAlreadyMember: boolean; // 이미 워크스페이스 멤버인지 여부
}

export interface InvitationAcceptRequest {
  code: string;
}

export interface InvitationAcceptResponse {
  message: string;
}


