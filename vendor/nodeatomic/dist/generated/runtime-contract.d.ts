export declare const descriptorSha256 = "c9e38c199c8f7aa3bd2533346c3202498ecd2e407f024437940945afef704985";
export declare const baselineDescriptorSha256 = "7f20692aca8ff40b81361a190672cbd4aa0d1388420c0b5e9f6fc86b8018e8dd";
export declare const consumerMethods: {
    "/atomic.AttestationService/ListAttestations": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.AttestationService/PrepareAttestation": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.AttestationService/RecordAttestation": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.AttestationService/VerifyAttestation": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/GetCapabilities": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/Health": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/ListRepositories": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/RegisterRepository": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/ResolveRepository": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.DaemonService/Shutdown": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.GitInteropService/ImportFromGit": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.GitInteropService/PreviewGitImport": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.GitInteropService/PushToGit": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.KnowledgeService/GetProjectIdentity": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.KnowledgeService/GetWorkflowSnapshot": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.KnowledgeService/MaintainKnowledgeGraph": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.KnowledgeService/QueryGraph": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.MaintenanceService/CheckRepository": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.MaintenanceService/CompactDatabase": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.MaintenanceService/ReindexWorkspace": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.MaintenanceService/Repair": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/AcknowledgeCheckpoint": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/AppendEnvelopes": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/AppendHookLog": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/BindCheckpointHash": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/DispatchTurnEvent": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/ExplainTurns": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/ExportProvenance": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/ForkSession": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/GetProvenance": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/GetSession": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/GetTurn": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/ListSessions": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/LoadFrozenEnvelopes": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/LoadHookLog": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/PrepareCheckpoint": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/RebuildSessionIndex": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/ReserveTurn": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ProvenanceService/UpdateTurn": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReactorService/CheckpointConsumer": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReactorService/Publish": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReactorService/PublishStream": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReactorService/Replay": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReactorService/Subscribe": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/AddFiles": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/ApplyStash": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/CreateStash": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/DropStash": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/InsertChanges": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/ListStashes": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/MoveFile": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/Record": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/RemoveFiles": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/Restore": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/Revise": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryMutationService/Unrecord": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/Diff": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/DiffWorkingCopy": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/GetChange": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/ListConflicts": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/Log": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/PreviewMutation": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/PreviewRestore": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.RepositoryQueryService/Status": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/ApproveReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/CancelReviewJob": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/GenerateReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/GetReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/InspectReviews": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/OpenReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/PrepareSourceReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ReviewService/RenderReview": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/CloseSandbox": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/CreateSandboxTree": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/GetChanges": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/GetFileStates": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/Materialize": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/OpenSandbox": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/PublishProvenance": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/RenewSandbox": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/SealSandboxImage": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/StageSandboxImage": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/SubmitAttestation": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SandboxService/SubmitChange": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SyncService/BindRemoteProject": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SyncService/ListRemotes": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SyncService/ManageRemotes": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SyncService/PullChanges": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.SyncService/PushChanges": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.TagService/CreateTag": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.TagService/DeleteTag": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.TagService/GetTag": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.TagService/ListTags": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.TriageService/ListTriageCandidates": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/CreateVaultEntity": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/DeleteVaultEntity": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/ExportVault": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/GetVaultContext": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/GetVaultEntry": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/InitVault": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/LinkVaultEntities": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/ListVaultEntries": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/ReplayVaultEvidence": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/SyncVault": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/UpdateVaultEntity": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.VaultService/ValidateVaultEntity": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/CreateView": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/DeleteView": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/ListViews": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/SetViewScope": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/SplitView": {
        fingerprint: string;
        unary: boolean;
    };
    "/atomic.ViewService/SwitchView": {
        fingerprint: string;
        unary: boolean;
    };
};
export declare const alternateMethodContracts: {
    "/atomic.RepositoryMutationService/InsertChanges": string[];
};
