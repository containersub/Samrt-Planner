# AWS Bedrock Setup Instructions

## The Error
The error you're seeing is because your IAM user doesn't have permission to invoke Bedrock models.

```
User: arn:aws:iam::891801344644:user/Vijay is not authorized to perform: bedrock:InvokeModel
```

## Solution Steps

### Step 1: Add IAM Policy (Required)

You need to attach a policy to your IAM user to allow Bedrock model invocation:

1. Go to AWS Console → IAM → Users → Vijay
2. Click "Add permissions" → "Attach policies directly"
3. Create a new policy with the following JSON:

```
json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "InvokeBedrockModel",
            "Effect": "Allow",
            "Action": [
                "bedrock:InvokeModel",
                "bedrock:InvokeModelWithResponseStream"
            ],
            "Resource": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-sonnet-20240229-v1:0"
        }
    ]
}
```

4. Or use the AWS managed policy: **AmazonBedrockFullAccess**

### Step 2: Update .env File

Make sure your `server/.env` file has:

```
AWS_ACCESS_KEY_ID=AKIA47I4ATKCEFNMBP64
AWS_SECRET_ACCESS_KEY=MYdQaP0lWhG8VJcXUpIhk6yvCMzErp8scgrZH4cD
```

### Step 3: Install Dependencies

Run this in the server directory:

```
bash
cd server
npm install
```

### Step 4: Start the Server

```
bash
node server.js
```

### Step 5: Test the Application

Your frontend will now call `http://localhost:5000/api/generate-trip` which will forward the request to AWS Bedrock from the backend (securely).

## Security Note

The credentials are now stored in the server's `.env` file instead of being exposed in the frontend code. This is much more secure.
