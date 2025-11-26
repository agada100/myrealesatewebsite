import AWS from "aws-sdk";
import { S3_BUCKET, AWS_REGION } from "../config";

AWS.config.update({ region: AWS_REGION });
const s3 = new AWS.S3();

export async function uploadBufferToS3(buffer: Buffer, key: string, contentType = "application/octet-stream") {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    ACL: "public-read",
  };
  await s3.putObject(params).promise();
  return `https://${S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
}
