export type MediaType = "image" | "video";

export type PostMedia = {
	url: string;
	type: MediaType;
};

export type PostInteractionKind = "like" | "repost" | "save";

export type Database = {
	public: {
		Tables: {
			posts: {
				Row: {
					id: string;
					author: string;
					body: string;
					media: PostMedia[];
					likes: number;
					dislikes: number;
					reposts: number;
					comment_count: number;
					last_comment_author: string | null;
					last_comment_body: string | null;
					created_at: string;
				};
				Insert: {
					id?: string;
					author: string;
					body: string;
					media?: PostMedia[];
					likes?: number;
					dislikes?: number;
					reposts?: number;
					comment_count?: number;
					last_comment_author?: string | null;
					last_comment_body?: string | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					author?: string;
					body?: string;
					media?: PostMedia[];
					likes?: number;
					dislikes?: number;
					reposts?: number;
					comment_count?: number;
					last_comment_author?: string | null;
					last_comment_body?: string | null;
					created_at?: string;
				};
				Relationships: [];
			};
			comments: {
				Row: {
					id: string;
					post_id: string;
					author: string;
					body: string;
					likes: number;
					created_at: string;
				};
				Insert: {
					id?: string;
					post_id: string;
					author: string;
					body: string;
					likes?: number;
					created_at?: string;
				};
				Update: {
					id?: string;
					post_id?: string;
					author?: string;
					body?: string;
					likes?: number;
					created_at?: string;
				};
				Relationships: [];
			};
			post_interactions: {
				Row: {
					post_id: string;
					actor: string;
					kind: PostInteractionKind;
					created_at: string;
				};
				Insert: {
					post_id: string;
					actor: string;
					kind: PostInteractionKind;
					created_at?: string;
				};
				Update: {
					post_id?: string;
					actor?: string;
					kind?: PostInteractionKind;
					created_at?: string;
				};
				Relationships: [];
			};
			comment_likes: {
				Row: {
					comment_id: string;
					actor: string;
					created_at: string;
				};
				Insert: {
					comment_id: string;
					actor: string;
					created_at?: string;
				};
				Update: {
					comment_id?: string;
					actor?: string;
					created_at?: string;
				};
				Relationships: [];
			};
		};
		Views: { [_ in never]: never };
		Functions: {
			set_post_interaction: {
				Args: {
					target_post: string;
					actor_name: string;
					interaction_kind: PostInteractionKind;
					active: boolean;
				};
				Returns: undefined;
			};
			set_comment_like: {
				Args: {
					target_comment: string;
					actor_name: string;
					active: boolean;
				};
				Returns: undefined;
			};
			rename_wall_profile: {
				Args: {
					previous_name: string;
					next_name: string;
				};
				Returns: undefined;
			};
		};
		Enums: { [_ in never]: never };
		CompositeTypes: { [_ in never]: never };
	};
};

export type Post = Database["public"]["Tables"]["posts"]["Row"];
export type Comment = Database["public"]["Tables"]["comments"]["Row"];
