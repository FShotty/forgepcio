UPDATE ThreadVote SET voterKey = 'i:' || voterIp WHERE voterKey IS NULL;
