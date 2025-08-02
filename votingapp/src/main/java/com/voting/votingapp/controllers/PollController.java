package com.voting.votingapp.controllers;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.voting.votingapp.model.OptionVote;
import com.voting.votingapp.model.Poll;

import com.voting.votingapp.repositories.PollRepository;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;



@RestController
@CrossOrigin(origins = "*") // Allow all origins for CORS
public class PollController {
    @Autowired
    PollRepository pollRepository;

    @PostMapping("/createPoll")
    public ResponseEntity<Poll> createPoll(@RequestBody JsonNode request) {
        String question = request.get("question").asText();
        List<String> options = new ArrayList<>();
        if (request.has("options")) {
            JsonNode optionsNode = request.get("options");
            if (optionsNode.isArray()) {
                for (JsonNode optionNode : optionsNode) {
                    options.add(optionNode.asText());
                }
            }
        }

        Poll poll = new Poll();
        poll.setQuestion(question);

        List<OptionVote> optionVotes = new ArrayList<>();
        for (String option : options) {
            OptionVote optionVote = new OptionVote();
            optionVote.setOptionText(option);
            optionVote.setVoteCount(0L);
            optionVotes.add(optionVote);
        }
        poll.setOptions(optionVotes);
        
        Poll savedPoll = pollRepository.save(poll);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedPoll);
    }

    @GetMapping("/allPolls")
    public ResponseEntity<List<Poll>> getAllPolls() {
        List<Poll> polls = pollRepository.findAll();
        return ResponseEntity.ok(polls);
    }

    @PostMapping("/vote")
    public ResponseEntity<Poll> addVote(@RequestBody JsonNode request) {
        Long pollId = request.get("pollId").asLong();
        int optionIndex = request.get("optionIndex").asInt();

        Poll poll = pollRepository.findById(pollId).orElse(null);
        Long previousvotes=poll.getOptions().get(optionIndex).getVoteCount();
        poll.getOptions().get(optionIndex).setVoteCount(previousvotes + 1L);
        Poll updatedPoll = pollRepository.save(poll);
        return ResponseEntity.ok(updatedPoll);
    }
    
    
    
}