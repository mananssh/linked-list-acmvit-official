import { signIn } from "@/auth"

export default function SignIn() {
    return (
        <form
            action={async () => {
                "use server"
                await signIn("google")
            }}
        >
            <button className="border-2 px-2 py-4 cursor-pointer rounded-md" type="submit">Sign In with Google</button>
        </form>
    )
} 